package server

import (
	"testing"
	"time"
)

func TestWSSessionDeadline(t *testing.T) {
	t.Parallel()

	joinedAt := time.Unix(1713553200, 0).UTC()
	got := wsSessionDeadline(joinedAt)
	want := joinedAt.Add(630 * time.Second)
	if !got.Equal(want) {
		t.Fatalf("session deadline mismatch: got %s, want %s", got.Format(time.RFC3339Nano), want.Format(time.RFC3339Nano))
	}
}

func TestWSReadDeadline(t *testing.T) {
	t.Parallel()

	now := time.Unix(1713553200, 0).UTC()
	t.Run("uses idle deadline before session expires", func(t *testing.T) {
		t.Parallel()

		sessionDeadline := now.Add(20 * time.Minute)
		got := wsReadDeadline(now, sessionDeadline)
		want := now.Add(pongWait)
		if !got.Equal(want) {
			t.Fatalf("read deadline mismatch: got %s, want %s", got.Format(time.RFC3339Nano), want.Format(time.RFC3339Nano))
		}
	})

	t.Run("caps at session deadline", func(t *testing.T) {
		t.Parallel()

		sessionDeadline := now.Add(30 * time.Second)
		got := wsReadDeadline(now, sessionDeadline)
		if !got.Equal(sessionDeadline) {
			t.Fatalf("read deadline mismatch: got %s, want %s", got.Format(time.RFC3339Nano), sessionDeadline.Format(time.RFC3339Nano))
		}
	})
}
