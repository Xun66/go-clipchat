package server

import (
	"fmt"
	"io/fs"
	"net/http"
	"regexp"
	"strings"
)

func registerAPIRoutes(mux *http.ServeMux, hub *Hub, apiBaseURL string) {
	handleWS := func(w http.ResponseWriter, r *http.Request) {
		serveWs(hub, w, r)
	}

	wsPath := joinBasePath(apiBaseURL, "/ws")
	mux.HandleFunc(wsPath, handleWS)
}

var (
	supportedSEOLangs = map[string]struct{}{
		"en": {},
		"zh": {},
		"es": {},
		"fr": {},
		"ja": {},
	}
	roomCodePattern = regexp.MustCompile(`^[A-Za-z0-9]+$`)
)

func registerStaticRoutes(mux *http.ServeMux, staticFS fs.FS, staticBaseURL string) error {
	fileServer := withStaticCompression(http.FileServer(http.FS(staticFS)))
	appShell, err := readAppShell(staticFS, staticBaseURL)
	if err != nil {
		return err
	}
	appShellHandler := withStaticCompression(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("X-Robots-Tag", "noindex, nofollow")
		w.Header().Set("Content-Type", "text/html; charset=utf-8")
		_, _ = w.Write(appShell)
	}))
	if staticBaseURL == "" {
		mux.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
			if isRoomShellPath(r.URL.Path, "") {
				appShellHandler.ServeHTTP(w, r)
				return
			}
			fileServer.ServeHTTP(w, r)
		})
		return nil
	}

	rootPath := staticBaseURL + "/"
	mux.HandleFunc(staticBaseURL, func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path != staticBaseURL {
			http.NotFound(w, r)
			return
		}
		writeLanguageRedirectPage(w, staticBaseURL)
	})

	strippedFileServer := withStaticCompression(http.StripPrefix(staticBaseURL, http.FileServer(http.FS(staticFS))))
	mux.HandleFunc(rootPath, func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path == rootPath {
			writeLanguageRedirectPage(w, staticBaseURL)
			return
		}
		if isRoomShellPath(r.URL.Path, staticBaseURL) {
			appShellHandler.ServeHTTP(w, r)
			return
		}
		if tryServeRewrittenHTML(w, r, staticFS, staticBaseURL) {
			return
		}
		strippedFileServer.ServeHTTP(w, r)
	})
	return nil
}

func joinBasePath(baseURL, suffix string) string {
	if baseURL == "" {
		return suffix
	}
	return baseURL + suffix
}

func isRoomShellPath(urlPath, staticBaseURL string) bool {
	relativePath := strings.Trim(urlPath, "/")
	if staticBaseURL != "" {
		rootPath := staticBaseURL + "/"
		if !strings.HasPrefix(urlPath, rootPath) {
			return false
		}
		relativePath = strings.Trim(strings.TrimPrefix(urlPath, rootPath), "/")
	}

	parts := strings.Split(relativePath, "/")
	if len(parts) != 3 {
		return false
	}
	lang := strings.ToLower(parts[0])
	if _, ok := supportedSEOLangs[lang]; !ok {
		return false
	}
	if parts[1] != "room" {
		return false
	}
	return roomCodePattern.MatchString(parts[2])
}

func readAppShell(staticFS fs.FS, staticBaseURL string) ([]byte, error) {
	raw, err := fs.ReadFile(staticFS, "app-shell/index.html")
	if err != nil {
		return nil, fmt.Errorf("read app shell: %w", err)
	}
	return rewriteHTMLBasePath(raw, staticBaseURL), nil
}

func writeLanguageRedirectPage(w http.ResponseWriter, staticBaseURL string) {
	targetBase := staticBaseURL
	if targetBase == "" {
		targetBase = "/"
	}
	w.Header().Set("X-Robots-Tag", "noindex, nofollow")
	w.Header().Set("Content-Type", "text/html; charset=utf-8")
	_, _ = fmt.Fprintf(w, `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <meta name="robots" content="noindex,nofollow" />
    <title>ClipChat Redirect</title>
  </head>
  <body>
    <script>
      (function () {
        var supported = ['en', 'zh', 'es', 'fr', 'ja'];
        var preferred = (navigator.languages || [navigator.language || 'en']).map(function (value) {
          return String(value || '').toLowerCase();
        });
        var lang = 'en';
        for (var i = 0; i < preferred.length; i += 1) {
          var primary = preferred[i].split('-')[0];
          if (supported.indexOf(primary) !== -1) {
            lang = primary;
            break;
          }
        }
        var targetBase = %q;
        if (targetBase === '/') {
          window.location.replace('/' + lang + '/');
          return;
        }
        window.location.replace(targetBase + '/' + lang + '/');
      })();
    </script>
  </body>
</html>
`, targetBase)
}
