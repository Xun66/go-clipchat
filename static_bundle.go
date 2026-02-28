package bundledstatic

import (
	"embed"
	"fmt"
	"io/fs"
	"os"
	"path/filepath"
	"strings"
)

const bundledStaticDir = "webui/dist"

//go:embed webui/dist
var bundledStatic embed.FS

func ResolveStaticFS(staticSource string) (fs.FS, string, error) {
	source := strings.TrimSpace(staticSource)
	if source == "" {
		staticFS, err := fs.Sub(bundledStatic, bundledStaticDir)
		if err != nil {
			return nil, "", fmt.Errorf("bundled static path %q not found: %w", bundledStaticDir, err)
		}
		return staticFS, "bundled(webui/dist)", nil
	}

	info, err := os.Stat(source)
	if err != nil {
		return nil, "", fmt.Errorf("static source %q: %w", source, err)
	}
	if !info.IsDir() {
		return nil, "", fmt.Errorf("static source %q is not a directory", source)
	}

	indexPath := filepath.Join(source, "index.html")
	if _, err := os.Stat(indexPath); err != nil {
		return nil, "", fmt.Errorf("static source %q missing index.html: %w", source, err)
	}

	return os.DirFS(source), source, nil
}
