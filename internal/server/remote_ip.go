package server

import (
	"net"
	"net/http"
	"strings"
)

func remoteIPFromRequest(r *http.Request) string {
	if r == nil {
		return ""
	}

	if forwarded := forwardedIP(r.Header.Get("X-Forwarded-For")); forwarded != "" {
		return forwarded
	}
	if realIP := headerIP(r.Header.Get("X-Real-IP")); realIP != "" {
		return realIP
	}
	return remoteIPFromAddr(r.RemoteAddr)
}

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

func forwardedIP(value string) string {
	for _, part := range strings.Split(value, ",") {
		if ip := headerIP(part); ip != "" {
			return ip
		}
	}
	return ""
}

func headerIP(value string) string {
	candidate := strings.TrimSpace(value)
	if candidate == "" {
		return ""
	}
	parsed := net.ParseIP(candidate)
	if parsed == nil {
		return ""
	}
	return parsed.String()
}
