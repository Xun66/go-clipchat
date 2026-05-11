package server

import (
	"encoding/json"
	"strings"
	"testing"
	"time"

	"golang.org/x/time/rate"
)

func TestHandleInboundMessageHeartbeatPing(t *testing.T) {
	t.Parallel()

	hub := newHub()
	client := &Client{
		hub:      hub,
		send:     make(chan []byte, 1),
		id:       "1700000000000-000001",
		channel:  "A1B2",
		nickname: "Alice",
	}

	state := newChannelState()
	state.clients[client] = struct{}{}
	hub.channels[client.channel] = state

	hub.handleInboundMessage(inboundEnvelope{
		sender:  client,
		payload: []byte(`{"type":"heartbeat_ping"}`),
	})

	select {
	case raw := <-client.send:
		var msg outboundMessage
		if err := json.Unmarshal(raw, &msg); err != nil {
			t.Fatalf("unmarshal heartbeat pong: %v", err)
		}
		if msg.Type != messageTypeHeartbeatPong {
			t.Fatalf("message type mismatch: got %q want %q", msg.Type, messageTypeHeartbeatPong)
		}
		if msg.ClientID != client.id {
			t.Fatalf("client id mismatch: got %q want %q", msg.ClientID, client.id)
		}
		if msg.ClientCount != 1 {
			t.Fatalf("client count mismatch: got %d want 1", msg.ClientCount)
		}
	case <-time.After(1 * time.Second):
		t.Fatal("expected heartbeat pong, got nothing")
	}
}

func TestHandleInboundMessageRateLimited(t *testing.T) {
	t.Parallel()

	hub := newHub()
	hub.messageRateLimiter = newIPMessageLimiter(rate.Limit(1), 1, time.Hour)

	client := &Client{
		hub:      hub,
		send:     make(chan []byte, 2),
		id:       "1700000000000-000001",
		channel:  "A1B2",
		nickname: "Alice",
		remoteIP: "203.0.113.5",
	}

	state := newChannelState()
	state.clients[client] = struct{}{}
	hub.channels[client.channel] = state

	hub.handleInboundMessage(inboundEnvelope{
		sender:  client,
		payload: []byte(`{"type":"heartbeat_ping"}`),
	})

	select {
	case <-client.send:
	case <-time.After(1 * time.Second):
		t.Fatal("expected first heartbeat pong, got nothing")
	}

	hub.handleInboundMessage(inboundEnvelope{
		sender:  client,
		payload: []byte(`{"type":"heartbeat_ping"}`),
	})

	select {
	case raw := <-client.send:
		var msg outboundMessage
		if err := json.Unmarshal(raw, &msg); err != nil {
			t.Fatalf("unmarshal rate-limit error payload: %v", err)
		}
		if msg.Type != messageTypeError {
			t.Fatalf("message type mismatch: got %q want %q", msg.Type, messageTypeError)
		}
		if !strings.Contains(msg.Error, "too many messages") {
			t.Fatalf("error detail mismatch: got %q", msg.Error)
		}
	case <-time.After(1 * time.Second):
		t.Fatal("expected rate-limit error, got nothing")
	}
}

func TestFormatRateLimitLogIncludesRemoteIP(t *testing.T) {
	t.Parallel()

	client := &Client{
		id:       "1700000000000-000001",
		channel:  "A1B2",
		nickname: "Alice",
		remoteIP: "203.0.113.5",
	}

	got := formatRateLimitLog(client)

	if !strings.Contains(got, "ip=203.0.113.5") {
		t.Fatalf("expected rate-limit log to include remote ip, got %q", got)
	}
	if !strings.Contains(got, "clientID=1700000000000-000001") {
		t.Fatalf("expected rate-limit log to include client id, got %q", got)
	}
}
