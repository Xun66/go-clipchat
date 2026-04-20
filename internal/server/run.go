package server

import (
	"fmt"
	"log"
	"net/http"

	bundledstatic "go-chatroom"
)

const maxPOSTBodyBytes int64 = 1 << 20

func withPOSTBodyLimit(next http.Handler, maxBytes int64) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Method == http.MethodPost {
			r.Body = http.MaxBytesReader(w, r.Body, maxBytes)
		}
		next.ServeHTTP(w, r)
	})
}

func Run() error {
	cfg, err := parseServerConfig()
	if err != nil {
		return err
	}

	hub := newHub()
	go hub.run()

	mux := http.NewServeMux()
	registerAPIRoutes(mux, hub, cfg.BaseURL)

	if cfg.DisableStaticServe {
		log.Printf("static routes disabled")
	} else {
		staticFS, sourceDesc, err := bundledstatic.ResolveStaticFS(cfg.StaticSource)
		if err != nil {
			return fmt.Errorf("resolve static source: %w", err)
		}
		if err := registerStaticRoutes(mux, staticFS, cfg.BaseURL); err != nil {
			return fmt.Errorf("register static routes: %w", err)
		}
		log.Printf("static routes enabled (base=%q source=%s)", displayBaseURL(cfg.BaseURL), sourceDesc)
	}

	httpServer := &http.Server{
		Addr:    cfg.ListenAddr,
		Handler: withPOSTBodyLimit(mux, maxPOSTBodyBytes),
	}

	log.Printf("ClipChat server listening on %s (base=%q)", cfg.ListenAddr, displayBaseURL(cfg.BaseURL))
	if err := httpServer.ListenAndServe(); err != nil {
		return fmt.Errorf("listen and serve: %w", err)
	}
	return nil
}
