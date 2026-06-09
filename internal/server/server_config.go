package server

import (
	"flag"
	"fmt"
	"os"
	"path"
	"strings"
)

const (
	defaultListenAddr = ":8080"
)

type serverConfig struct {
	ListenAddr         string
	BaseURL            string
	StaticSource       string
	DisableStaticServe bool
	RuntimeConfigPath  string
}

func parseServerConfig() (serverConfig, error) {
	cfg := serverConfig{}

	disableStaticFromEnv, err := parseBoolEnv("DISABLE_STATIC_SERVE", false)
	if err != nil {
		return cfg, err
	}

	listenAddrFlag := flag.String("listen-addr", envOrDefault("LISTEN_ADDR", defaultListenAddr), "HTTP listen address, e.g. :8080 or 0.0.0.0:8080")
	baseURLFlag := flag.String("base-url", os.Getenv("BASE_URL"), "base URL prefix for API and static routes, empty means root, e.g. /chat")
	staticSourceFlag := flag.String("static-source", os.Getenv("STATIC_SOURCE"), "static source directory, empty means use bundled static files")
	disableStaticFlag := flag.Bool("disable-static-serve", disableStaticFromEnv, "disable static file routes")
	runtimeConfigFlag := flag.String("runtime-config", os.Getenv("RUNTIME_CONFIG"), "runtime YAML config path for reloadable settings such as rate limits")
	if err := flag.CommandLine.Parse(os.Args[1:]); err != nil {
		return cfg, err
	}

	cfg.ListenAddr = strings.TrimSpace(*listenAddrFlag)
	if cfg.ListenAddr == "" {
		return cfg, fmt.Errorf("listen addr cannot be empty")
	}

	cfg.BaseURL, err = normalizeBaseURL(*baseURLFlag)
	if err != nil {
		return cfg, fmt.Errorf("invalid BASE_URL/base-url: %w", err)
	}

	cfg.StaticSource = strings.TrimSpace(*staticSourceFlag)
	cfg.DisableStaticServe = *disableStaticFlag
	cfg.RuntimeConfigPath = strings.TrimSpace(*runtimeConfigFlag)
	return cfg, nil
}

func envOrDefault(key, fallback string) string {
	if value := strings.TrimSpace(os.Getenv(key)); value != "" {
		return value
	}
	return fallback
}

func parseBoolEnv(key string, fallback bool) (bool, error) {
	raw := strings.TrimSpace(os.Getenv(key))
	if raw == "" {
		return fallback, nil
	}

	switch strings.ToLower(raw) {
	case "1", "true", "yes", "on":
		return true, nil
	case "0", "false", "no", "off":
		return false, nil
	default:
		return false, fmt.Errorf("%s must be one of: 1/0/true/false/yes/no/on/off", key)
	}
}

func normalizeBaseURL(raw string) (string, error) {
	value := strings.TrimSpace(raw)
	if value == "" || value == "/" {
		return "", nil
	}
	if !strings.HasPrefix(value, "/") {
		return "", fmt.Errorf("must start with '/'")
	}

	cleaned := path.Clean(value)
	if cleaned == "." || cleaned == "/" {
		return "", nil
	}
	if !strings.HasPrefix(cleaned, "/") {
		cleaned = "/" + cleaned
	}
	return cleaned, nil
}

func displayBaseURL(baseURL string) string {
	if baseURL == "" {
		return "/"
	}
	return baseURL
}
