package server

import (
	"net"
	"strings"
)

func remoteIPFromAddr(remoteAddr string) string {
	trimmed := strings.TrimSpace(remoteAddr)
	if trimmed == "" {
		return ""
	}

	host, _, err := net.SplitHostPort(trimmed)
	if err == nil {
		return normalizeHostIP(host)
	}

	unwrapped := strings.TrimPrefix(strings.TrimSuffix(trimmed, "]"), "[")
	return normalizeHostIP(unwrapped)
}

func normalizeHostIP(value string) string {
	candidate := strings.TrimSpace(value)
	if candidate == "" {
		return ""
	}
	if parsed := net.ParseIP(candidate); parsed != nil {
		return parsed.String()
	}
	return candidate
}
