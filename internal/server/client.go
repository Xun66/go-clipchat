package server

import (
	"log"
	"net/http"
	"net/url"
	"os"
	"regexp"
	"strings"
	"time"
	"unicode/utf8"

	"github.com/gorilla/websocket"
)

const (
	writeWait        = 10 * time.Second
	pongWait         = 60 * time.Second
	pingPeriod       = (pongWait * 9) / 10
	maxWSMessageSize = 1 << 20
	maxNicknameChars = 24
)

var channelCodeRegex = regexp.MustCompile(`^[A-Z0-9]{4}$`)
var originPolicy = newOriginPolicy(os.Getenv("WS_ALLOWED_ORIGINS"))

var upgrader = websocket.Upgrader{
	ReadBufferSize:  1024,
	WriteBufferSize: 1024,
	CheckOrigin: func(r *http.Request) bool {
		return originPolicy.isAllowed(r.Header.Get("Origin"))
	},
}

type wsOriginPolicy struct {
	allowAll bool
	allowed  map[string]struct{}
}

func newOriginPolicy(raw string) wsOriginPolicy {
	policy := wsOriginPolicy{
		allowAll: true,
		allowed:  make(map[string]struct{}),
	}

	trimmed := strings.TrimSpace(raw)
	if trimmed == "" {
		return policy
	}

	policy.allowAll = false
	for _, part := range strings.Split(trimmed, ",") {
		value := strings.TrimSpace(part)
		if value == "" {
			continue
		}
		if value == "*" {
			policy.allowAll = true
			policy.allowed = map[string]struct{}{}
			return policy
		}

		normalized, ok := normalizeOrigin(value)
		if !ok {
			continue
		}
		policy.allowed[normalized] = struct{}{}
	}

	return policy
}

func (p wsOriginPolicy) isAllowed(origin string) bool {
	if p.allowAll {
		return true
	}
	normalized, ok := normalizeOrigin(origin)
	if !ok {
		return false
	}
	_, exists := p.allowed[normalized]
	return exists
}

func normalizeOrigin(raw string) (string, bool) {
	parsed, err := url.Parse(strings.TrimSpace(raw))
	if err != nil {
		return "", false
	}
	if parsed.Scheme == "" || parsed.Host == "" {
		return "", false
	}
	return strings.ToLower(parsed.Scheme) + "://" + strings.ToLower(parsed.Host), true
}

// Client is a single websocket connection.
type Client struct {
	hub      *Hub
	conn     *websocket.Conn
	send     chan []byte
	id       string
	channel  string
	nickname string
	remoteIP string
	joinedAt time.Time
}

func (c *Client) readPump() {
	defer func() {
		c.hub.connectionLimiter.Release(c.remoteIP)
		c.hub.unregister <- c
		if err := c.conn.Close(); err != nil {
			log.Printf("websocket readclose error: %v", err)
		}
	}()

	c.conn.SetReadLimit(maxWSMessageSize)
	sessionDeadline := wsSessionDeadline(c.joinedAt)
	if err := c.conn.SetReadDeadline(wsReadDeadline(time.Now(), sessionDeadline)); err != nil {
		log.Printf("set read deadline error: %v", err)
		return
	}
	c.conn.SetPongHandler(func(string) error {
		if err := c.conn.SetReadDeadline(wsReadDeadline(time.Now(), sessionDeadline)); err != nil {
			return err
		}
		return nil
	})

	for {
		_, message, err := c.conn.ReadMessage()
		if err != nil {
			if websocket.IsUnexpectedCloseError(err, websocket.CloseGoingAway, websocket.CloseAbnormalClosure) {
				log.Printf("websocket read error: %v", err)
			}
			break
		}

		c.hub.inbound <- inboundEnvelope{sender: c, payload: message}
	}
}

func (c *Client) writePump() {
	ticker := time.NewTicker(pingPeriod)
	defer func() {
		ticker.Stop()
		_ = c.conn.Close()
	}()

	for {
		select {
		case message, ok := <-c.send:
			if err := c.conn.SetWriteDeadline(time.Now().Add(writeWait)); err != nil {
				log.Printf("set write deadline error: %v", err)
				return
			}
			if !ok {
				_ = c.conn.WriteMessage(websocket.CloseMessage, []byte{})
				return
			}
			if err := c.conn.WriteMessage(websocket.TextMessage, message); err != nil {
				return
			}
		case <-ticker.C:
			if err := c.conn.SetWriteDeadline(time.Now().Add(writeWait)); err != nil {
				log.Printf("set write deadline error: %v", err)
				return
			}
			if err := c.conn.WriteMessage(websocket.PingMessage, nil); err != nil {
				return
			}
		}
	}
}

func serveWs(hub *Hub, w http.ResponseWriter, r *http.Request) {
	channel := strings.ToUpper(strings.TrimSpace(r.URL.Query().Get("channel")))
	if !channelCodeRegex.MatchString(channel) {
		http.Error(w, "channel must be exactly 4 letters or digits", http.StatusBadRequest)
		return
	}

	nickname := sanitizeNickname(r.URL.Query().Get("nickname"))
	if nickname == "" {
		nickname = "Guest"
	}

	remoteIP := remoteIPFromRequest(r)
	if !hub.connectionLimiter.Acquire(remoteIP) {
		log.Print(formatConnectionLimitLog(remoteIP, channel, nickname, hub.connectionLimiter.snapshot()))
		http.Error(w, "too many connections from this ip", http.StatusTooManyRequests)
		return
	}

	conn, err := upgrader.Upgrade(w, r, nil)
	if err != nil {
		hub.connectionLimiter.Release(remoteIP)
		log.Printf("websocket upgrade failed: %v", err)
		return
	}

	client := &Client{
		hub:      hub,
		conn:     conn,
		send:     make(chan []byte, 256),
		id:       "",
		channel:  channel,
		nickname: nickname,
		remoteIP: remoteIP,
		joinedAt: time.Now().UTC(),
	}
	client.hub.register <- client

	go client.writePump()
	go client.readPump()
}

func sanitizeNickname(name string) string {
	trimmed := strings.TrimSpace(name)
	if trimmed == "" {
		return ""
	}

	if utf8.RuneCountInString(trimmed) <= maxNicknameChars {
		return trimmed
	}

	runes := []rune(trimmed)
	return string(runes[:maxNicknameChars])
}
