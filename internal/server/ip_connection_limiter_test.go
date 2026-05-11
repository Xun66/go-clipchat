package server

import "testing"

func TestIPConnectionLimiterAcquireReleaseAndUpdate(t *testing.T) {
	t.Parallel()

	limiter := newIPConnectionLimiter(2)
	ip := "203.0.113.5"

	if !limiter.Acquire(ip) {
		t.Fatal("expected first acquire to succeed")
	}
	if !limiter.Acquire(ip) {
		t.Fatal("expected second acquire to succeed")
	}
	if limiter.Acquire(ip) {
		t.Fatal("expected third acquire to be rejected")
	}

	limiter.Release(ip)
	if !limiter.Acquire(ip) {
		t.Fatal("expected acquire to succeed after release")
	}

	limiter.Update(4)
	if got := limiter.snapshot(); got != 4 {
		t.Fatalf("limit mismatch after update: got %d want 4", got)
	}

	for range 2 {
		if !limiter.Acquire(ip) {
			t.Fatal("expected acquire to succeed after raising limit")
		}
	}
	if limiter.Acquire(ip) {
		t.Fatal("expected acquire to fail after reaching updated limit")
	}
}
