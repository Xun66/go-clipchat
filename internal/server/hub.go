package server

import (
	crand "crypto/rand"
	"encoding/base64"
	"encoding/binary"
	"encoding/json"
	"fmt"
	"log"
	"sort"
	"strconv"
	"strings"
	"time"
	"unicode"
	"unicode/utf8"
)

const (
	textMessageLimitChars         = 100000
	textMessageLimitBytes         = 300 * 1024
	smallRoomFileLimitBytes       = 500 * 1024
	crowdedRoomFileLimitBytes     = 100 * 1024
	crowdedRoomThreshold      int = 5

	aesGCMAlgorithm  = "AES-256-GCM"
	aesGCMNonceBytes = 12
	aesGCMTagBytes   = 16
)

type channelState struct {
	clients map[*Client]struct{}
}

// Hub maintains channels and active websocket clients.
type Hub struct {
	channels           map[string]*channelState
	register           chan *Client
	unregister         chan *Client
	inbound            chan inboundEnvelope
	messageRateLimiter *ipMessageLimiter
	connectionLimiter  *ipConnectionLimiter
}

func newHub() *Hub {
	return &Hub{
		channels:           make(map[string]*channelState),
		register:           make(chan *Client),
		unregister:         make(chan *Client),
		inbound:            make(chan inboundEnvelope),
		messageRateLimiter: newIPMessageLimiter(defaultIPMessageRate, defaultIPMessageBurst, 0),
		connectionLimiter:  newIPConnectionLimiter(defaultMaxConnectionsPerIP),
	}
}

func newChannelState() *channelState {
	return &channelState{
		clients: make(map[*Client]struct{}),
	}
}

func (h *Hub) run() {
	for {
		select {
		case client := <-h.register:
			h.registerClient(client)
		case client := <-h.unregister:
			h.unregisterClient(client)
		case envelope := <-h.inbound:
			h.handleInboundMessage(envelope)
		}
	}
}

func (h *Hub) registerClient(client *Client) {
	state, ok := h.channels[client.channel]
	if !ok {
		state = newChannelState()
		h.channels[client.channel] = state
	}

	if client.id == "" {
		for {
			candidate := generateClientID(client.joinedAt)
			if !hasClientID(state.clients, candidate) {
				client.id = candidate
				break
			}
		}
	}
	client.nickname = ensureUniqueNickname(state.clients, client.nickname, nil)

	state.clients[client] = struct{}{}

	count := len(state.clients)
	h.sendSelfInfo(client)
	h.broadcastRoomInfo(client.channel)
	h.sendSystemToClient(client, "self_join", fmt.Sprintf("You joined channel %s", client.channel), count)
	h.sendSystemToClient(client, "online_count", fmt.Sprintf("%d people online", count), count)
	h.broadcastSystem(client.channel, client, "join", fmt.Sprintf("%s joined channel %s", client.nickname, client.channel), client)

	log.Printf("client joined channel=%s clientID=%s nickname=%s online=%d", client.channel, client.id, client.nickname, count)
}

func (h *Hub) sendSelfInfo(client *Client) {
	message := outboundMessage{
		Type:     messageTypeSelfInfo,
		Channel:  client.channel,
		Nickname: client.nickname,
		ClientID: client.id,
		SentAt:   time.Now().UTC().Format(time.RFC3339),
	}
	h.send(client, mustMarshal(message))
}

func (h *Hub) unregisterClient(client *Client) {
	state, ok := h.channels[client.channel]
	if !ok {
		return
	}

	if _, exists := state.clients[client]; !exists {
		return
	}

	delete(state.clients, client)
	close(client.send)

	count := len(state.clients)
	if count == 0 {
		delete(h.channels, client.channel)
		log.Printf("channel %s is now empty and removed", client.channel)
		return
	}

	h.broadcastRoomInfo(client.channel)
	h.broadcastSystem(client.channel, client, "leave", fmt.Sprintf("%s left channel %s", client.nickname, client.channel), nil)

	log.Printf("client left channel=%s clientID=%s nickname=%s online=%d", client.channel, client.id, client.nickname, count)
}

func (h *Hub) handleInboundMessage(envelope inboundEnvelope) {
	if envelope.sender == nil {
		return
	}
	if !h.messageRateLimiter.Allow(envelope.sender.remoteIP) {
		log.Print(formatRateLimitLog(envelope.sender))
		h.sendError(envelope.sender, "too many messages, please slow down")
		return
	}

	state, ok := h.channels[envelope.sender.channel]
	if !ok {
		h.sendError(envelope.sender, "channel does not exist")
		return
	}

	var req inboundClientMessage
	if err := json.Unmarshal(envelope.payload, &req); err != nil {
		h.sendError(envelope.sender, "invalid json payload")
		return
	}

	switch req.Type {
	case messageTypeText:
		h.handleTextMessage(envelope.sender, state.clients, req)
	case messageTypeFile:
		h.handleFileMessage(envelope.sender, state.clients, req)
	case messageTypeRename:
		h.handleRenameMessage(envelope.sender, state.clients, req)
	case messageTypeHeartbeatPing:
		h.handleHeartbeatPing(envelope.sender, state.clients)
	default:
		h.sendError(envelope.sender, "unsupported message type")
	}
}

func (h *Hub) handleHeartbeatPing(sender *Client, channelClients map[*Client]struct{}) {
	count := len(channelClients)
	message := outboundMessage{
		Type:        messageTypeHeartbeatPong,
		Channel:     sender.channel,
		ClientID:    sender.id,
		ClientCount: count,
		FileLimit:   fileLimitForCount(count),
		SentAt:      time.Now().UTC().Format(time.RFC3339),
	}
	h.send(sender, mustMarshal(message))
}

func (h *Hub) handleRenameMessage(sender *Client, channelClients map[*Client]struct{}, req inboundClientMessage) {
	nextNickname := sanitizeNickname(req.Nickname)
	if nextNickname == "" {
		h.sendError(sender, "nickname cannot be empty")
		return
	}

	nextNickname = ensureUniqueNickname(channelClients, nextNickname, sender)
	if nextNickname == sender.nickname {
		h.sendSelfInfo(sender)
		h.broadcastRoomInfo(sender.channel)
		return
	}

	oldNickname := sender.nickname
	sender.nickname = nextNickname
	count := len(channelClients)

	h.sendSelfInfo(sender)
	h.broadcastRoomInfo(sender.channel)
	h.broadcastSystem(sender.channel, sender, "rename", fmt.Sprintf("%s is now %s", oldNickname, sender.nickname), nil)

	log.Printf("client renamed channel=%s clientID=%s old=%s new=%s online=%d", sender.channel, sender.id, oldNickname, sender.nickname, count)
}

func (h *Hub) handleTextMessage(sender *Client, channelClients map[*Client]struct{}, req inboundClientMessage) {
	onlineCount := len(channelClients)

	if req.Encrypted {
		nonce, ciphertext, err := h.validateEncryptedPayload(req)
		if err != nil {
			h.sendError(sender, err.Error())
			return
		}
		if len(ciphertext) <= aesGCMTagBytes {
			h.sendError(sender, "encrypted text payload is invalid")
			return
		}
		if len(nonce) != aesGCMNonceBytes {
			h.sendError(sender, "encrypted nonce is invalid")
			return
		}
		plaintextBytes := len(ciphertext) - aesGCMTagBytes
		if req.TextBytes > 0 && req.TextBytes != plaintextBytes {
			h.sendError(sender, "encrypted text metadata does not match payload size")
			return
		}
		if plaintextBytes > textMessageLimitBytes {
			h.sendError(sender, fmt.Sprintf("encrypted text exceeds %d bytes", textMessageLimitBytes))
			return
		}

		message := outboundMessage{
			Type:        messageTypeText,
			Channel:     sender.channel,
			Nickname:    sender.nickname,
			ClientID:    sender.id,
			Encrypted:   true,
			Algorithm:   aesGCMAlgorithm,
			Nonce:       strings.TrimSpace(req.Nonce),
			CipherText:  strings.TrimSpace(req.CipherText),
			TextBytes:   plaintextBytes,
			ClientCount: onlineCount,
			FileLimit:   fileLimitForCount(onlineCount),
			SentAt:      time.Now().UTC().Format(time.RFC3339),
		}
		h.broadcast(sender.channel, mustMarshal(message), nil)
		return
	}

	text := req.Text
	if strings.TrimSpace(text) == "" {
		h.sendError(sender, "text cannot be empty")
		return
	}

	charCount := utf8.RuneCountInString(text)
	if charCount > textMessageLimitChars {
		h.sendError(sender, fmt.Sprintf("text exceeds %d characters", textMessageLimitChars))
		return
	}

	message := outboundMessage{
		Type:        messageTypeText,
		Channel:     sender.channel,
		Nickname:    sender.nickname,
		ClientID:    sender.id,
		Text:        text,
		TextChars:   charCount,
		TextBytes:   len([]byte(text)),
		ClientCount: onlineCount,
		FileLimit:   fileLimitForCount(onlineCount),
		SentAt:      time.Now().UTC().Format(time.RFC3339),
	}
	h.broadcast(sender.channel, mustMarshal(message), nil)
}

func (h *Hub) handleFileMessage(sender *Client, channelClients map[*Client]struct{}, req inboundClientMessage) {
	if strings.TrimSpace(req.FileName) == "" {
		h.sendError(sender, "fileName is required")
		return
	}

	onlineCount := len(channelClients)
	limit := fileLimitForCount(onlineCount)

	mimeType := req.MimeType
	if strings.TrimSpace(mimeType) == "" {
		mimeType = "application/octet-stream"
	}

	if req.Encrypted {
		nonce, ciphertext, err := h.validateEncryptedPayload(req)
		if err != nil {
			h.sendError(sender, err.Error())
			return
		}
		if len(nonce) != aesGCMNonceBytes {
			h.sendError(sender, "encrypted nonce is invalid")
			return
		}
		if len(ciphertext) <= aesGCMTagBytes {
			h.sendError(sender, "encrypted file payload is invalid")
			return
		}

		plaintextSize := len(ciphertext) - aesGCMTagBytes
		if req.FileSize > 0 && req.FileSize != plaintextSize {
			h.sendError(sender, "encrypted file metadata does not match payload size")
			return
		}
		if plaintextSize >= limit {
			h.sendError(sender, fmt.Sprintf("file size must be smaller than %dKB (online users: %d)", limit/1024, onlineCount))
			return
		}

		message := outboundMessage{
			Type:        messageTypeFile,
			Channel:     sender.channel,
			Nickname:    sender.nickname,
			ClientID:    sender.id,
			FileName:    req.FileName,
			MimeType:    mimeType,
			FileSize:    plaintextSize,
			Encrypted:   true,
			Algorithm:   aesGCMAlgorithm,
			Nonce:       strings.TrimSpace(req.Nonce),
			CipherText:  strings.TrimSpace(req.CipherText),
			ClientCount: onlineCount,
			FileLimit:   limit,
			SentAt:      time.Now().UTC().Format(time.RFC3339),
		}
		h.broadcast(sender.channel, mustMarshal(message), nil)
		return
	}

	if strings.TrimSpace(req.FileBase64) == "" {
		h.sendError(sender, "fileBase64 is required")
		return
	}

	decoded, err := decodeBase64(req.FileBase64)
	if err != nil {
		h.sendError(sender, "fileBase64 is invalid")
		return
	}
	if len(decoded) == 0 {
		h.sendError(sender, "file cannot be empty")
		return
	}
	if len(decoded) >= limit {
		h.sendError(sender, fmt.Sprintf("file size must be smaller than %dKB (online users: %d)", limit/1024, onlineCount))
		return
	}

	message := outboundMessage{
		Type:        messageTypeFile,
		Channel:     sender.channel,
		Nickname:    sender.nickname,
		ClientID:    sender.id,
		FileName:    req.FileName,
		MimeType:    mimeType,
		FileBase64:  strings.TrimSpace(req.FileBase64),
		FileSize:    len(decoded),
		ClientCount: onlineCount,
		FileLimit:   limit,
		SentAt:      time.Now().UTC().Format(time.RFC3339),
	}
	h.broadcast(sender.channel, mustMarshal(message), nil)
}

func (h *Hub) validateEncryptedPayload(req inboundClientMessage) ([]byte, []byte, error) {
	if !strings.EqualFold(strings.TrimSpace(req.Algorithm), aesGCMAlgorithm) {
		return nil, nil, fmt.Errorf("unsupported encryption algorithm")
	}
	if strings.TrimSpace(req.Nonce) == "" || strings.TrimSpace(req.CipherText) == "" {
		return nil, nil, fmt.Errorf("encrypted payload is incomplete")
	}

	nonce, err := decodeBase64(req.Nonce)
	if err != nil {
		return nil, nil, fmt.Errorf("encrypted nonce is invalid")
	}
	ciphertext, err := decodeBase64(req.CipherText)
	if err != nil {
		return nil, nil, fmt.Errorf("encrypted ciphertext is invalid")
	}
	return nonce, ciphertext, nil
}

func (h *Hub) sendSystemToClient(client *Client, event, text string, count int) {
	message := outboundMessage{
		Type:        messageTypeSystem,
		Channel:     client.channel,
		Nickname:    client.nickname,
		ClientID:    client.id,
		SystemEvent: event,
		Text:        text,
		ClientCount: count,
		FileLimit:   fileLimitForCount(count),
		SentAt:      time.Now().UTC().Format(time.RFC3339),
	}
	h.send(client, mustMarshal(message))
}

func (h *Hub) broadcastRoomInfo(channel string) {
	state, ok := h.channels[channel]
	if !ok {
		return
	}

	count := len(state.clients)
	message := outboundMessage{
		Type:        messageTypeRoomInfo,
		Channel:     channel,
		ClientCount: count,
		FileLimit:   fileLimitForCount(count),
		Members:     buildRoomMembers(state.clients),
		SentAt:      time.Now().UTC().Format(time.RFC3339),
	}
	h.broadcast(channel, mustMarshal(message), nil)
}

func (h *Hub) sendError(client *Client, detail string) {
	message := outboundMessage{
		Type:   messageTypeError,
		Error:  detail,
		SentAt: time.Now().UTC().Format(time.RFC3339),
	}
	h.send(client, mustMarshal(message))
}

func (h *Hub) broadcastSystem(channel string, actor *Client, event, text string, exclude *Client) {
	state, ok := h.channels[channel]
	if !ok {
		return
	}

	count := len(state.clients)
	message := outboundMessage{
		Type:        messageTypeSystem,
		Channel:     channel,
		Nickname:    actor.nickname,
		ClientID:    actor.id,
		SystemEvent: event,
		Text:        text,
		ClientCount: count,
		FileLimit:   fileLimitForCount(count),
		SentAt:      time.Now().UTC().Format(time.RFC3339),
	}
	h.broadcast(channel, mustMarshal(message), exclude)
}

func (h *Hub) send(client *Client, payload []byte) {
	select {
	case client.send <- payload:
	default:
		h.unregisterClient(client)
	}
}

func (h *Hub) broadcast(channel string, payload []byte, exclude *Client) {
	state, ok := h.channels[channel]
	if !ok {
		return
	}

	for client := range state.clients {
		if exclude != nil && client == exclude {
			continue
		}
		select {
		case client.send <- payload:
		default:
			h.unregisterClient(client)
		}
	}
}

func buildRoomMembers(channelClients map[*Client]struct{}) []roomMember {
	members := make([]roomMember, 0, len(channelClients))
	for client := range channelClients {
		members = append(members, roomMember{
			ClientID: client.id,
			Nickname: client.nickname,
			JoinedAt: client.joinedAt.UTC().Format(time.RFC3339),
		})
	}

	sort.Slice(members, func(i, j int) bool {
		left := strings.ToLower(members[i].Nickname)
		right := strings.ToLower(members[j].Nickname)
		if left == right {
			return members[i].ClientID < members[j].ClientID
		}
		return left < right
	})

	return members
}

func ensureUniqueNickname(channelClients map[*Client]struct{}, nickname string, exclude *Client) string {
	candidate := nickname
	for hasNicknameConflict(channelClients, candidate, exclude) {
		candidate = bumpNicknameSuffix(candidate)
	}
	return candidate
}

func hasNicknameConflict(channelClients map[*Client]struct{}, candidate string, exclude *Client) bool {
	normalizedCandidate := stripUnicodeWhitespace(candidate)
	for client := range channelClients {
		if exclude != nil && client == exclude {
			continue
		}
		if stripUnicodeWhitespace(client.nickname) == normalizedCandidate {
			return true
		}
	}
	return false
}

func stripUnicodeWhitespace(value string) string {
	if value == "" {
		return ""
	}
	var builder strings.Builder
	builder.Grow(len(value))
	for _, r := range value {
		if unicode.IsSpace(r) {
			continue
		}
		builder.WriteRune(r)
	}
	return builder.String()
}

func bumpNicknameSuffix(name string) string {
	lastSpace := strings.LastIndex(name, " ")
	if lastSpace >= 0 && lastSpace < len(name)-1 {
		suffix := name[lastSpace+1:]
		if n, err := strconv.Atoi(suffix); err == nil {
			return fmt.Sprintf("%s %d", name[:lastSpace], n+1)
		}
	}
	return name + " 1"
}

func hasClientID(channelClients map[*Client]struct{}, candidate string) bool {
	for client := range channelClients {
		if client.id == candidate {
			return true
		}
	}
	return false
}

func generateClientID(joinedAt time.Time) string {
	millis := joinedAt.UTC().UnixMilli()
	if millis <= 0 {
		millis = time.Now().UTC().UnixMilli()
	}
	return fmt.Sprintf("%d-%06d", millis, randomClientIDSuffix())
}

func randomClientIDSuffix() int {
	var buf [4]byte
	if _, err := crand.Read(buf[:]); err == nil {
		return int(binary.BigEndian.Uint32(buf[:]) % 1000000)
	}
	now := time.Now().UTC().UnixNano()
	if now < 0 {
		now = -now
	}
	return int(now % 1000000)
}

func fileLimitForCount(count int) int {
	if count > crowdedRoomThreshold {
		return crowdedRoomFileLimitBytes
	}
	return smallRoomFileLimitBytes
}

func decodeBase64(value string) ([]byte, error) {
	trimmed := strings.TrimSpace(value)
	decoded, err := base64.StdEncoding.DecodeString(trimmed)
	if err == nil {
		return decoded, nil
	}
	return base64.RawStdEncoding.DecodeString(trimmed)
}

func mustMarshal(message outboundMessage) []byte {
	payload, err := json.Marshal(message)
	if err != nil {
		log.Printf("marshal outbound message failed: %v", err)
		return []byte(`{"type":"error","error":"internal error"}`)
	}
	return payload
}

func formatRateLimitLog(client *Client) string {
	if client == nil {
		return "rate limited client=<nil>"
	}
	return fmt.Sprintf(
		"rate limited client channel=%s clientID=%s nickname=%s ip=%s",
		client.channel,
		client.id,
		client.nickname,
		client.remoteIP,
	)
}
