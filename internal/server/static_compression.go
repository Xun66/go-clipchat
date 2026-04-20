package server

import (
	"compress/gzip"
	"net/http"
	"path"
	"strconv"
	"strings"
)

func withStaticCompression(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodGet || r.Header.Get("Range") != "" || !acceptsGzip(r.Header.Get("Accept-Encoding")) {
			next.ServeHTTP(w, r)
			return
		}
		if !isCompressibleStaticPath(r.URL.Path) {
			next.ServeHTTP(w, r)
			return
		}

		gzw := &gzipResponseWriter{ResponseWriter: w}
		defer func() {
			_ = gzw.Close()
		}()
		next.ServeHTTP(gzw, r)
	})
}

func acceptsGzip(acceptEncoding string) bool {
	for _, token := range strings.Split(strings.ToLower(acceptEncoding), ",") {
		raw := strings.TrimSpace(token)
		if raw == "" {
			continue
		}

		name, params, hasParams := strings.Cut(raw, ";")
		if strings.TrimSpace(name) != "gzip" {
			continue
		}

		quality := 1.0
		if hasParams {
			for _, p := range strings.Split(params, ";") {
				key, value, ok := strings.Cut(strings.TrimSpace(p), "=")
				if !ok || strings.TrimSpace(key) != "q" {
					continue
				}
				q, err := strconv.ParseFloat(strings.TrimSpace(value), 64)
				if err != nil {
					break
				}
				quality = q
				break
			}
		}

		if quality > 0 {
			return true
		}
	}
	return false
}

func isCompressibleStaticPath(urlPath string) bool {
	ext := strings.ToLower(path.Ext(urlPath))
	if ext == "" {
		return true
	}

	switch ext {
	case ".html", ".css", ".js", ".mjs", ".json", ".txt", ".xml", ".svg", ".map":
		return true
	default:
		return false
	}
}

type gzipResponseWriter struct {
	http.ResponseWriter
	gzipWriter      *gzip.Writer
	wroteHeader     bool
	skipCompression bool
}

func (w *gzipResponseWriter) WriteHeader(status int) {
	if w.wroteHeader {
		return
	}
	w.wroteHeader = true

	if !statusCanHaveBody(status) || w.Header().Get("Content-Encoding") != "" {
		w.skipCompression = true
		w.ResponseWriter.WriteHeader(status)
		return
	}

	w.Header().Add("Vary", "Accept-Encoding")
	w.Header().Set("Content-Encoding", "gzip")
	w.Header().Del("Content-Length")
	w.ResponseWriter.WriteHeader(status)
}

func (w *gzipResponseWriter) Write(p []byte) (int, error) {
	if !w.wroteHeader {
		w.WriteHeader(http.StatusOK)
	}
	if w.skipCompression {
		return w.ResponseWriter.Write(p)
	}
	if w.gzipWriter == nil {
		w.gzipWriter = gzip.NewWriter(w.ResponseWriter)
	}
	return w.gzipWriter.Write(p)
}

func (w *gzipResponseWriter) Flush() {
	if w.gzipWriter != nil {
		_ = w.gzipWriter.Flush()
	}
	if flusher, ok := w.ResponseWriter.(http.Flusher); ok {
		flusher.Flush()
	}
}

func (w *gzipResponseWriter) Close() error {
	if w.gzipWriter == nil {
		return nil
	}
	return w.gzipWriter.Close()
}

func statusCanHaveBody(status int) bool {
	if status >= 100 && status < 200 {
		return false
	}
	return status != http.StatusNoContent && status != http.StatusNotModified
}
