package server

import (
	"testing"

	"golang.org/x/time/rate"
)

func TestIPMessageLimiterUpdateReplacesRateAndBurst(t *testing.T) {
	t.Parallel()

	limiter := newIPMessageLimiter(rate.Limit(1), 1, 0)
	ip := "203.0.113.5"

	if !limiter.Allow(ip) {
		t.Fatal("expected first request to pass")
	}
	if limiter.Allow(ip) {
		t.Fatal("expected second request to be rate limited before update")
	}

	limiter.Update(rate.Limit(4), 4)

	limit, burst := limiter.snapshot()
	if limit != rate.Limit(4) || burst != 4 {
		t.Fatalf("settings mismatch after update: got (%v, %d) want (4, 4)", limit, burst)
	}

	for range 4 {
		if !limiter.Allow(ip) {
			t.Fatal("expected request to pass after limiter update")
		}
	}
	if limiter.Allow(ip) {
		t.Fatal("expected burst to be exhausted after updated limit is consumed")
	}
}
