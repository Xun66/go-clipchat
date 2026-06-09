package server

import (
	"log"
	"os"
	"os/signal"
	"strings"
	"syscall"
)

type runtimeConfigReloader struct {
	path              string
	messageLimiter    *ipMessageLimiter
	connectionLimiter *ipConnectionLimiter
}

func startRuntimeConfigReloader(path string, messageLimiter *ipMessageLimiter, connectionLimiter *ipConnectionLimiter) (func(), error) {
	trimmedPath := strings.TrimSpace(path)
	if trimmedPath == "" {
		return func() {}, nil
	}

	reloader := runtimeConfigReloader{
		path:              trimmedPath,
		messageLimiter:    messageLimiter,
		connectionLimiter: connectionLimiter,
	}
	if err := reloader.reload(); err != nil {
		return nil, err
	}

	signals := make(chan os.Signal, 1)
	signal.Notify(signals, syscall.SIGHUP)

	done := make(chan struct{})
	go func() {
		for {
			select {
			case <-done:
				return
			case <-signals:
				if err := reloader.reload(); err != nil {
					log.Printf("runtime config reload failed path=%s: %v", reloader.path, err)
					continue
				}
				log.Printf("runtime config reloaded path=%s", reloader.path)
			}
		}
	}()

	return func() {
		close(done)
		signal.Stop(signals)
	}, nil
}

func (r runtimeConfigReloader) reload() error {
	cfg, err := loadRuntimeConfigFile(r.path)
	if err != nil {
		return err
	}

	limit, burst, maxConnectionsPerIP := cfg.rateLimitValues()
	r.messageLimiter.Update(limit, burst)
	r.connectionLimiter.Update(maxConnectionsPerIP)
	return nil
}
