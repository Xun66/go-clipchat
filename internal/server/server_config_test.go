package server

import (
	"flag"
	"os"
	"testing"
)

func TestNormalizeBaseURL(t *testing.T) {
	t.Parallel()

	tests := []struct {
		name      string
		raw       string
		want      string
		wantError bool
	}{
		{
			name: "non-empty base path",
			raw:  "/chat",
			want: "/chat",
		},
		{
			name: "normalize root slash",
			raw:  "/",
			want: "",
		},
		{
			name: "empty means root",
			raw:  "",
			want: "",
		},
		{
			name:      "must start with slash",
			raw:       "chat",
			wantError: true,
		},
	}

	for _, tc := range tests {
		tc := tc
		t.Run(tc.name, func(t *testing.T) {
			t.Parallel()

			got, err := normalizeBaseURL(tc.raw)
			if tc.wantError {
				if err == nil {
					t.Fatalf("expected error, got nil")
				}
				return
			}

			if err != nil {
				t.Fatalf("unexpected error: %v", err)
			}
			if got != tc.want {
				t.Fatalf("resolved base mismatch: got %q, want %q", got, tc.want)
			}
		})
	}
}

func TestParseServerConfig_DoesNotAcceptAddrAlias(t *testing.T) {
	originalCommandLine := flag.CommandLine
	originalArgs := os.Args
	defer func() {
		flag.CommandLine = originalCommandLine
		os.Args = originalArgs
	}()

	flag.CommandLine = flag.NewFlagSet(os.Args[0], flag.ContinueOnError)
	os.Args = []string{"clipchat", "-addr=:9090"}

	if _, err := parseServerConfig(); err == nil {
		t.Fatal("expected -addr to be rejected, got nil error")
	}
}
