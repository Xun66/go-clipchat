package server

import (
	"bytes"
	"io/fs"
	"net/http"
	"path"
	"strings"
)

func rewriteHTMLBasePath(content []byte, baseURL string) []byte {
	baseURL = strings.TrimSpace(baseURL)
	if baseURL == "" {
		return content
	}

	prefix := baseURL + "/"
	rewritten := bytes.ReplaceAll(content, []byte(`href="/`), []byte(`href="`+prefix))
	rewritten = bytes.ReplaceAll(rewritten, []byte(`src="/`), []byte(`src="`+prefix))
	rewritten = bytes.ReplaceAll(rewritten, []byte(`action="/`), []byte(`action="`+prefix))
	return rewritten
}

func tryServeRewrittenHTML(w http.ResponseWriter, r *http.Request, staticFS fs.FS, staticBaseURL string) bool {
	staticPath, ok := resolveStaticHTMLPath(r.URL.Path, staticBaseURL)
	if !ok {
		return false
	}

	raw, err := fs.ReadFile(staticFS, staticPath)
	if err != nil {
		return false
	}

	w.Header().Set("Content-Type", "text/html; charset=utf-8")
	_, _ = w.Write(rewriteHTMLBasePath(raw, staticBaseURL))
	return true
}

func resolveStaticHTMLPath(urlPath, staticBaseURL string) (string, bool) {
	baseRoot := staticBaseURL + "/"
	if !strings.HasPrefix(urlPath, baseRoot) {
		return "", false
	}

	relative := strings.TrimPrefix(urlPath, baseRoot)
	relative = strings.TrimSpace(relative)
	if relative == "" {
		return "", false
	}

	filePath := relative
	if strings.HasSuffix(relative, "/") {
		filePath = relative + "index.html"
	} else if strings.HasSuffix(relative, ".html") {
		filePath = relative
	} else if strings.Contains(path.Base(relative), ".") {
		return "", false
	} else {
		filePath = relative + "/index.html"
	}

	cleaned := path.Clean("/" + filePath)
	if cleaned == "/" || strings.HasPrefix(cleaned, "/..") {
		return "", false
	}

	return strings.TrimPrefix(cleaned, "/"), true
}
