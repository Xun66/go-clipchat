package server

import "testing"

func TestResolveStaticHTMLPath(t *testing.T) {
	t.Parallel()

	tests := []struct {
		name    string
		urlPath string
		baseURL string
		want    string
		ok      bool
	}{
		{name: "nested index path", urlPath: "/chat/en/about/", baseURL: "/chat", want: "en/about/index.html", ok: true},
		{name: "landing without trailing slash", urlPath: "/chat/en", baseURL: "/chat", want: "en/index.html", ok: true},
		{name: "explicit html path", urlPath: "/chat/en/about/index.html", baseURL: "/chat", want: "en/about/index.html", ok: true},
		{name: "asset path should skip", urlPath: "/chat/assets/app.js", baseURL: "/chat", want: "", ok: false},
		{name: "mismatch base", urlPath: "/en/about/", baseURL: "/chat", want: "", ok: false},
	}

	for _, tc := range tests {
		tc := tc
		t.Run(tc.name, func(t *testing.T) {
			t.Parallel()
			got, ok := resolveStaticHTMLPath(tc.urlPath, tc.baseURL)
			if ok != tc.ok {
				t.Fatalf("ok mismatch: got %v want %v", ok, tc.ok)
			}
			if got != tc.want {
				t.Fatalf("path mismatch: got %q want %q", got, tc.want)
			}
		})
	}
}

func TestRewriteHTMLBasePath(t *testing.T) {
	t.Parallel()

	input := []byte(`<a href="/en/">x</a><script src="/assets/app.js"></script><form action="/submit"></form>`)
	got := string(rewriteHTMLBasePath(input, "/chat"))
	want := `<a href="/chat/en/">x</a><script src="/chat/assets/app.js"></script><form action="/chat/submit"></form>`
	if got != want {
		t.Fatalf("rewrite mismatch: got %q want %q", got, want)
	}
}
