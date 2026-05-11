package server

import (
	"strconv"
	"strings"
	"sync"
)

const defaultMaxConnectionsPerIP = 24

type ipConnectionLimiter struct {
	mu         sync.Mutex
	maxPerIP   int
	activeByIP map[string]int
}

func newIPConnectionLimiter(maxPerIP int) *ipConnectionLimiter {
	return &ipConnectionLimiter{
		maxPerIP:   normalizeMaxConnectionsPerIP(maxPerIP),
		activeByIP: make(map[string]int),
	}
}

func (l *ipConnectionLimiter) Acquire(ip string) bool {
	l.mu.Lock()
	defer l.mu.Unlock()

	key := normalizeLimiterIP(ip)
	if l.activeByIP[key] >= l.maxPerIP {
		return false
	}
	l.activeByIP[key]++
	return true
}

func (l *ipConnectionLimiter) Release(ip string) {
	l.mu.Lock()
	defer l.mu.Unlock()

	key := normalizeLimiterIP(ip)
	current := l.activeByIP[key]
	if current <= 1 {
		delete(l.activeByIP, key)
		return
	}
	l.activeByIP[key] = current - 1
}

func (l *ipConnectionLimiter) Update(maxPerIP int) {
	l.mu.Lock()
	defer l.mu.Unlock()

	l.maxPerIP = normalizeMaxConnectionsPerIP(maxPerIP)
}

func (l *ipConnectionLimiter) snapshot() int {
	l.mu.Lock()
	defer l.mu.Unlock()

	return l.maxPerIP
}

func normalizeMaxConnectionsPerIP(value int) int {
	if value <= 0 {
		return defaultMaxConnectionsPerIP
	}
	return value
}

func formatConnectionLimitLog(ip string, channel string, nickname string, maxPerIP int) string {
	return strings.Join([]string{
		"connection limit reached",
		"channel=" + channel,
		"nickname=" + nickname,
		"ip=" + normalizeLimiterIP(ip),
		"maxPerIP=" + strconv.Itoa(maxPerIP),
	}, " ")
}
