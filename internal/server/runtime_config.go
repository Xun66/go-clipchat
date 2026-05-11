package server

import (
	"errors"
	"fmt"
	"os"
	"strings"

	"golang.org/x/time/rate"
	"gopkg.in/yaml.v3"
)

type runtimeConfig struct {
	RateLimit rateLimitRuntimeConfig `yaml:"rate_limit"`
}

type rateLimitRuntimeConfig struct {
	MessagesPerSecond   float64 `yaml:"messages_per_second"`
	Burst               int     `yaml:"burst"`
	MaxConnectionsPerIP int     `yaml:"max_connections_per_ip"`
}

func defaultRuntimeConfig() runtimeConfig {
	return runtimeConfig{
		RateLimit: rateLimitRuntimeConfig{
			MessagesPerSecond:   float64(defaultIPMessageRate),
			Burst:               defaultIPMessageBurst,
			MaxConnectionsPerIP: defaultMaxConnectionsPerIP,
		},
	}
}

func loadRuntimeConfigFile(path string) (runtimeConfig, error) {
	trimmedPath := strings.TrimSpace(path)
	if trimmedPath == "" {
		return defaultRuntimeConfig(), nil
	}

	raw, err := os.ReadFile(trimmedPath)
	if err != nil {
		if errors.Is(err, os.ErrNotExist) {
			return defaultRuntimeConfig(), nil
		}
		return runtimeConfig{}, fmt.Errorf("read runtime config: %w", err)
	}

	cfg := runtimeConfig{}
	decoder := yaml.NewDecoder(strings.NewReader(string(raw)))
	decoder.KnownFields(true)
	if err := decoder.Decode(&cfg); err != nil {
		return runtimeConfig{}, fmt.Errorf("decode runtime config: %w", err)
	}
	if err := cfg.validate(); err != nil {
		return runtimeConfig{}, err
	}
	return cfg, nil
}

func (c runtimeConfig) validate() error {
	if c.RateLimit.MessagesPerSecond <= 0 {
		return fmt.Errorf("rate_limit.messages_per_second must be greater than 0")
	}
	if c.RateLimit.Burst <= 0 {
		return fmt.Errorf("rate_limit.burst must be greater than 0")
	}
	if c.RateLimit.MaxConnectionsPerIP <= 0 {
		return fmt.Errorf("rate_limit.max_connections_per_ip must be greater than 0")
	}
	return nil
}

func (c runtimeConfig) rateLimitValues() (rate.Limit, int, int) {
	return rate.Limit(c.RateLimit.MessagesPerSecond), c.RateLimit.Burst, c.RateLimit.MaxConnectionsPerIP
}
