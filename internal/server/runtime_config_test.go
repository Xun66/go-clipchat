package server

import (
	"os"
	"path/filepath"
	"testing"

	"golang.org/x/time/rate"
)

func TestLoadRuntimeConfigStrictRejectsUnknownField(t *testing.T) {
	t.Parallel()

	path := writeRuntimeConfigFile(t, `
rate_limit:
  messages_per_second: 3
  burst: 6
  max_connections_per_ip: 24
  extra: true
`)

	if _, err := loadRuntimeConfigFile(path); err == nil {
		t.Fatal("expected strict yaml parsing error, got nil")
	}
}

func TestLoadRuntimeConfigFileParsesRateLimit(t *testing.T) {
	t.Parallel()

	path := writeRuntimeConfigFile(t, `
rate_limit:
  messages_per_second: 3
  burst: 6
  max_connections_per_ip: 24
`)

	cfg, err := loadRuntimeConfigFile(path)
	if err != nil {
		t.Fatalf("load runtime config: %v", err)
	}

	if cfg.RateLimit.MessagesPerSecond != 3 {
		t.Fatalf("messages_per_second mismatch: got %v want 3", cfg.RateLimit.MessagesPerSecond)
	}
	if cfg.RateLimit.Burst != 6 {
		t.Fatalf("burst mismatch: got %d want 6", cfg.RateLimit.Burst)
	}
	if cfg.RateLimit.MaxConnectionsPerIP != 24 {
		t.Fatalf("max_connections_per_ip mismatch: got %d want 24", cfg.RateLimit.MaxConnectionsPerIP)
	}
}

func TestLoadRuntimeConfigFileUsesDefaultsWhenMissing(t *testing.T) {
	t.Parallel()

	path := filepath.Join(t.TempDir(), "missing.yaml")

	cfg, err := loadRuntimeConfigFile(path)
	if err != nil {
		t.Fatalf("load missing runtime config: %v", err)
	}

	if cfg.RateLimit.MessagesPerSecond != float64(defaultIPMessageRate) {
		t.Fatalf("messages_per_second mismatch: got %v want %v", cfg.RateLimit.MessagesPerSecond, float64(defaultIPMessageRate))
	}
	if cfg.RateLimit.Burst != defaultIPMessageBurst {
		t.Fatalf("burst mismatch: got %d want %d", cfg.RateLimit.Burst, defaultIPMessageBurst)
	}
	if cfg.RateLimit.MaxConnectionsPerIP != defaultMaxConnectionsPerIP {
		t.Fatalf("max_connections_per_ip mismatch: got %d want %d", cfg.RateLimit.MaxConnectionsPerIP, defaultMaxConnectionsPerIP)
	}
}

func TestRuntimeConfigReloaderReloadKeepsPreviousRateLimitOnInvalidConfig(t *testing.T) {
	t.Parallel()

	path := writeRuntimeConfigFile(t, `
rate_limit:
  messages_per_second: 4
  burst: 8
  max_connections_per_ip: 10
`)

	limiter := newIPMessageLimiter(rate.Limit(1), 1, 0)
	connections := newIPConnectionLimiter(defaultMaxConnectionsPerIP)
	reloader := runtimeConfigReloader{
		path:              path,
		messageLimiter:    limiter,
		connectionLimiter: connections,
	}

	if err := reloader.reload(); err != nil {
		t.Fatalf("initial reload: %v", err)
	}

	limit, burst := limiter.snapshot()
	if limit != rate.Limit(4) || burst != 8 {
		t.Fatalf("rate limit mismatch after valid reload: got (%v, %d) want (4, 8)", limit, burst)
	}
	if got := connections.snapshot(); got != 10 {
		t.Fatalf("max connections mismatch after valid reload: got %d want 10", got)
	}

	if err := os.WriteFile(path, []byte(`
rate_limit:
  messages_per_second: 10
  burst: 12
  max_connections_per_ip: 20
  unknown: true
`), 0o600); err != nil {
		t.Fatalf("write invalid runtime config: %v", err)
	}

	if err := reloader.reload(); err == nil {
		t.Fatal("expected invalid reload to fail, got nil")
	}

	limit, burst = limiter.snapshot()
	if limit != rate.Limit(4) || burst != 8 {
		t.Fatalf("rate limit should remain unchanged after invalid reload: got (%v, %d) want (4, 8)", limit, burst)
	}
	if got := connections.snapshot(); got != 10 {
		t.Fatalf("max connections should remain unchanged after invalid reload: got %d want 10", got)
	}
}

func TestRuntimeConfigReloaderReloadUsesDefaultsWhenFileDisappears(t *testing.T) {
	t.Parallel()

	path := writeRuntimeConfigFile(t, `
rate_limit:
  messages_per_second: 4
  burst: 8
  max_connections_per_ip: 10
`)

	limiter := newIPMessageLimiter(rate.Limit(1), 1, 0)
	connections := newIPConnectionLimiter(defaultMaxConnectionsPerIP)
	reloader := runtimeConfigReloader{
		path:              path,
		messageLimiter:    limiter,
		connectionLimiter: connections,
	}

	if err := reloader.reload(); err != nil {
		t.Fatalf("initial reload: %v", err)
	}

	if err := os.Remove(path); err != nil {
		t.Fatalf("remove runtime config: %v", err)
	}

	if err := reloader.reload(); err != nil {
		t.Fatalf("reload after file removal: %v", err)
	}

	limit, burst := limiter.snapshot()
	if limit != defaultIPMessageRate || burst != defaultIPMessageBurst {
		t.Fatalf("rate limit mismatch after missing file fallback: got (%v, %d) want (%v, %d)", limit, burst, defaultIPMessageRate, defaultIPMessageBurst)
	}
	if got := connections.snapshot(); got != defaultMaxConnectionsPerIP {
		t.Fatalf("max connections mismatch after missing file fallback: got %d want %d", got, defaultMaxConnectionsPerIP)
	}
}

func writeRuntimeConfigFile(t *testing.T, content string) string {
	t.Helper()

	dir := t.TempDir()
	path := filepath.Join(dir, "config.yaml")
	if err := os.WriteFile(path, []byte(content), 0o600); err != nil {
		t.Fatalf("write runtime config file: %v", err)
	}
	return path
}
