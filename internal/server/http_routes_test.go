package server

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"testing/fstest"
)

func TestIsRoomShellPath(t *testing.T) {
	t.Parallel()

	tests := []struct {
		name    string
		baseURL string
		path    string
		want    bool
	}{
		{name: "valid room route with base", baseURL: "/chat", path: "/chat/en/room/A1B2", want: true},
		{name: "valid room route at root", baseURL: "", path: "/en/room/A1B2", want: true},
		{name: "unsupported language", baseURL: "/chat", path: "/de/room/A1B2", want: false},
		{name: "allow non-4-char room route", baseURL: "/chat", path: "/chat/en/room/ABC", want: true},
		{name: "invalid room chars", baseURL: "/chat", path: "/chat/en/room/A1-2", want: false},
		{name: "room with extra segment", baseURL: "/chat", path: "/chat/en/room/A1B2/extra", want: false},
	}

	for _, tc := range tests {
		tc := tc
		t.Run(tc.name, func(t *testing.T) {
			t.Parallel()
			got := isRoomShellPath(tc.path, tc.baseURL)
			if got != tc.want {
				t.Fatalf("isRoomShellPath(%q, %q)=%v, want %v", tc.path, tc.baseURL, got, tc.want)
			}
		})
	}
}

func TestRegisterStaticRoutes_RoomNoindexAndBaseHref(t *testing.T) {
	t.Parallel()

	staticFS := fstest.MapFS{
		"app-shell/index.html": {
			Data: []byte(`<html><head><meta name="robots" content="noindex,nofollow"></head><body>app</body></html>`),
		},
		"en/index.html": {
			Data: []byte("landing"),
		},
	}

	mux := http.NewServeMux()
	if err := registerStaticRoutes(mux, staticFS, "/chat"); err != nil {
		t.Fatalf("register static routes: %v", err)
	}

	req := httptest.NewRequest(http.MethodGet, "/chat/en/room/A1B2", nil)
	rec := httptest.NewRecorder()
	mux.ServeHTTP(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("status mismatch: got %d want %d", rec.Code, http.StatusOK)
	}
	if got := rec.Header().Get("X-Robots-Tag"); got != "noindex, nofollow" {
		t.Fatalf("X-Robots-Tag mismatch: got %q", got)
	}
	if body := rec.Body.String(); !strings.Contains(body, `noindex,nofollow`) {
		t.Fatalf("app shell content mismatch: %q", body)
	}
}

func TestRegisterStaticRoutes_RoomNoindexAtRoot(t *testing.T) {
	t.Parallel()

	staticFS := fstest.MapFS{
		"app-shell/index.html": {
			Data: []byte(`<html><head><meta name="robots" content="noindex,nofollow"></head><body>app</body></html>`),
		},
		"en/index.html": {
			Data: []byte("landing"),
		},
	}

	mux := http.NewServeMux()
	if err := registerStaticRoutes(mux, staticFS, ""); err != nil {
		t.Fatalf("register static routes: %v", err)
	}

	req := httptest.NewRequest(http.MethodGet, "/en/room/A1B2", nil)
	rec := httptest.NewRecorder()
	mux.ServeHTTP(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("status mismatch: got %d want %d", rec.Code, http.StatusOK)
	}
	if got := rec.Header().Get("X-Robots-Tag"); got != "noindex, nofollow" {
		t.Fatalf("X-Robots-Tag mismatch: got %q", got)
	}
	if body := rec.Body.String(); !strings.Contains(body, `noindex,nofollow`) {
		t.Fatalf("app shell content mismatch: %q", body)
	}
}

func TestRegisterStaticRoutes_BasePathRedirectPage(t *testing.T) {
	t.Parallel()

	staticFS := fstest.MapFS{
		"app-shell/index.html": {
			Data: []byte(`<html><head></head></html>`),
		},
	}

	mux := http.NewServeMux()
	if err := registerStaticRoutes(mux, staticFS, "/chat"); err != nil {
		t.Fatalf("register static routes: %v", err)
	}

	req := httptest.NewRequest(http.MethodGet, "/chat", nil)
	rec := httptest.NewRecorder()
	mux.ServeHTTP(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("status mismatch: got %d want %d", rec.Code, http.StatusOK)
	}
	if got := rec.Header().Get("X-Robots-Tag"); got != "noindex, nofollow" {
		t.Fatalf("X-Robots-Tag mismatch: got %q", got)
	}
	if body := rec.Body.String(); !strings.Contains(body, "window.location.replace") {
		t.Fatalf("redirect script missing: %q", body)
	}
}

func TestRegisterStaticRoutes_BasePathRewritesHTMLAssetsAndLinks(t *testing.T) {
	t.Parallel()

	staticFS := fstest.MapFS{
		"app-shell/index.html": {
			Data: []byte(`<html><head><script src="/assets/app.js"></script></head><body><a href="/en/">home</a></body></html>`),
		},
		"en/about/index.html": {
			Data: []byte(`<html><head><link href="/assets/app.css" rel="stylesheet"></head><body><a href="/en/privacy/">privacy</a></body></html>`),
		},
	}

	mux := http.NewServeMux()
	if err := registerStaticRoutes(mux, staticFS, "/chat"); err != nil {
		t.Fatalf("register static routes: %v", err)
	}

	req := httptest.NewRequest(http.MethodGet, "/chat/en/about/", nil)
	rec := httptest.NewRecorder()
	mux.ServeHTTP(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("status mismatch: got %d want %d", rec.Code, http.StatusOK)
	}
	body := rec.Body.String()
	if !strings.Contains(body, `href="/chat/assets/app.css"`) {
		t.Fatalf("asset prefix rewrite missing: %q", body)
	}
	if !strings.Contains(body, `href="/chat/en/privacy/"`) {
		t.Fatalf("page link rewrite missing: %q", body)
	}
}

func TestRegisterStaticRoutes_BasePathRewritesAppShell(t *testing.T) {
	t.Parallel()

	staticFS := fstest.MapFS{
		"app-shell/index.html": {
			Data: []byte(`<html><head><script src="/assets/app.js"></script></head><body><a href="/en/">home</a></body></html>`),
		},
		"en/index.html": {
			Data: []byte("landing"),
		},
	}

	mux := http.NewServeMux()
	if err := registerStaticRoutes(mux, staticFS, "/chat"); err != nil {
		t.Fatalf("register static routes: %v", err)
	}

	req := httptest.NewRequest(http.MethodGet, "/chat/en/room/A1B2", nil)
	rec := httptest.NewRecorder()
	mux.ServeHTTP(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("status mismatch: got %d want %d", rec.Code, http.StatusOK)
	}
	body := rec.Body.String()
	if !strings.Contains(body, `src="/chat/assets/app.js"`) {
		t.Fatalf("app shell asset rewrite missing: %q", body)
	}
	if !strings.Contains(body, `href="/chat/en/"`) {
		t.Fatalf("app shell link rewrite missing: %q", body)
	}
}

func TestRegisterAPIRoutes_WithBasePathDoesNotExposeRootWS(t *testing.T) {
	t.Parallel()

	mux := http.NewServeMux()
	hub := newHub()
	registerAPIRoutes(mux, hub, "/chat")

	rootReq := httptest.NewRequest(http.MethodGet, "/ws?channel=A1B2&nickname=alice", nil)
	rootRec := httptest.NewRecorder()
	mux.ServeHTTP(rootRec, rootReq)

	if rootRec.Code != http.StatusNotFound {
		t.Fatalf("root /ws should not be registered when base path is set, got %d", rootRec.Code)
	}

	baseReq := httptest.NewRequest(http.MethodGet, "/chat/ws?channel=A1B2&nickname=alice", nil)
	baseRec := httptest.NewRecorder()
	mux.ServeHTTP(baseRec, baseReq)

	if baseRec.Code == http.StatusNotFound {
		t.Fatal("base path /chat/ws should be registered")
	}
}
