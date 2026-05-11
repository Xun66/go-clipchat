package server

import (
	"strings"
	"sync"
	"time"

	"golang.org/x/time/rate"
)

const (
	defaultIPMessageRate  = rate.Limit(1)
	defaultIPMessageBurst = 2
)

type ipRateEntry struct {
	limiter  *rate.Limiter
	lastSeen time.Time
}

type ipMessageLimiter struct {
	mu          sync.Mutex
	limit       rate.Limit
	burst       int
	staleAfter  time.Duration
	entries     map[string]*ipRateEntry
	now         func() time.Time
	nextCleanup time.Time
}

func newIPMessageLimiter(limit rate.Limit, burst int, staleAfter time.Duration) *ipMessageLimiter {
	limit, burst, staleAfter = normalizeLimiterSettings(limit, burst, staleAfter)

	return &ipMessageLimiter{
		limit:      limit,
		burst:      burst,
		staleAfter: staleAfter,
		entries:    make(map[string]*ipRateEntry),
		now:        time.Now,
	}
}

func normalizeLimiterSettings(limit rate.Limit, burst int, staleAfter time.Duration) (rate.Limit, int, time.Duration) {
	if limit <= 0 {
		limit = defaultIPMessageRate
	}
	if burst <= 0 {
		burst = defaultIPMessageBurst
	}
	if staleAfter <= 0 {
		staleAfter = limiterWindow(limit, burst)
	}
	return limit, burst, staleAfter
}

func limiterWindow(limit rate.Limit, burst int) time.Duration {
	if limit <= 0 || burst <= 0 {
		return time.Second
	}

	seconds := float64(burst) / float64(limit)
	window := time.Duration(seconds * float64(time.Second))
	if window < time.Second {
		return time.Second
	}
	return window
}

func (l *ipMessageLimiter) Allow(ip string) bool {
	l.mu.Lock()
	defer l.mu.Unlock()

	key := normalizeLimiterIP(ip)
	now := l.now()

	if l.nextCleanup.IsZero() || now.After(l.nextCleanup) {
		l.cleanupStale(now)
		l.nextCleanup = now.Add(l.staleAfter)
	}

	entry, ok := l.entries[key]
	if !ok {
		entry = &ipRateEntry{
			limiter: rate.NewLimiter(l.limit, l.burst),
		}
		l.entries[key] = entry
	}

	entry.lastSeen = now
	return entry.limiter.Allow()
}

func (l *ipMessageLimiter) Update(limit rate.Limit, burst int) {
	l.mu.Lock()
	defer l.mu.Unlock()

	limit, burst, staleAfter := normalizeLimiterSettings(limit, burst, 0)
	l.limit = limit
	l.burst = burst
	l.staleAfter = staleAfter
	l.entries = make(map[string]*ipRateEntry)
	l.nextCleanup = time.Time{}
}

func (l *ipMessageLimiter) snapshot() (rate.Limit, int) {
	l.mu.Lock()
	defer l.mu.Unlock()

	return l.limit, l.burst
}

func (l *ipMessageLimiter) cleanupStale(now time.Time) {
	for ip, entry := range l.entries {
		if now.Sub(entry.lastSeen) >= l.staleAfter {
			delete(l.entries, ip)
		}
	}
}

func normalizeLimiterIP(ip string) string {
	trimmed := strings.TrimSpace(ip)
	if trimmed == "" {
		return "unknown"
	}
	return strings.ToLower(trimmed)
}
