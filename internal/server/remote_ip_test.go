package server

import (
	"net/http/httptest"
	"testing"
)

func TestRemoteIPFromRequestPrefersForwardedFor(t *testing.T) {
	t.Parallel()

	req := httptest.NewRequest("GET", "http://example.com/ws", nil)
	req.RemoteAddr = "172.17.0.1:54321"
	req.Header.Set("X-Forwarded-For", "203.0.113.5, 172.17.0.1")
	req.Header.Set("X-Real-IP", "198.51.100.8")

	got := remoteIPFromRequest(req)

	if got != "203.0.113.5" {
		t.Fatalf("remote ip mismatch: got %q want %q", got, "203.0.113.5")
	}
}

func TestRemoteIPFromRequestFallsBackToRealIP(t *testing.T) {
	t.Parallel()

	req := httptest.NewRequest("GET", "http://example.com/ws", nil)
	req.RemoteAddr = "172.17.0.1:54321"
	req.Header.Set("X-Forwarded-For", "not-an-ip")
	req.Header.Set("X-Real-IP", "198.51.100.8")

	got := remoteIPFromRequest(req)

	if got != "198.51.100.8" {
		t.Fatalf("remote ip mismatch: got %q want %q", got, "198.51.100.8")
	}
}

func TestRemoteIPFromRequestFallsBackToRemoteAddr(t *testing.T) {
	t.Parallel()

	req := httptest.NewRequest("GET", "http://example.com/ws", nil)
	req.RemoteAddr = "172.17.0.1:54321"

	got := remoteIPFromRequest(req)

	if got != "172.17.0.1" {
		t.Fatalf("remote ip mismatch: got %q want %q", got, "172.17.0.1")
	}
}
