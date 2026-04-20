package server

const (
	messageTypeText          = "text"
	messageTypeFile          = "file"
	messageTypeRename        = "rename"
	messageTypeHeartbeatPing = "heartbeat_ping"
	messageTypeHeartbeatPong = "heartbeat_pong"
	messageTypeSystem        = "system"
	messageTypeError         = "error"
	messageTypeRoomInfo      = "room_info"
	messageTypeSelfInfo      = "self"
)

type inboundClientMessage struct {
	Type      string `json:"type"`
	Nickname  string `json:"nickname,omitempty"`
	Text      string `json:"text,omitempty"`
	TextChars int    `json:"textChars,omitempty"`
	TextBytes int    `json:"textBytes,omitempty"`

	FileName   string `json:"fileName,omitempty"`
	MimeType   string `json:"mimeType,omitempty"`
	FileBase64 string `json:"fileBase64,omitempty"`
	FileSize   int    `json:"fileSize,omitempty"`

	Encrypted  bool   `json:"encrypted,omitempty"`
	Algorithm  string `json:"algorithm,omitempty"`
	Nonce      string `json:"nonce,omitempty"`
	CipherText string `json:"cipherText,omitempty"`
}

type outboundMessage struct {
	Type        string `json:"type"`
	Channel     string `json:"channel,omitempty"`
	Nickname    string `json:"nickname,omitempty"`
	ClientID    string `json:"clientId,omitempty"`
	SystemEvent string `json:"systemEvent,omitempty"`

	Text      string `json:"text,omitempty"`
	TextChars int    `json:"textChars,omitempty"`
	TextBytes int    `json:"textBytes,omitempty"`

	FileName   string `json:"fileName,omitempty"`
	MimeType   string `json:"mimeType,omitempty"`
	FileBase64 string `json:"fileBase64,omitempty"`
	FileSize   int    `json:"fileSize,omitempty"`

	Encrypted  bool   `json:"encrypted,omitempty"`
	Algorithm  string `json:"algorithm,omitempty"`
	Nonce      string `json:"nonce,omitempty"`
	CipherText string `json:"cipherText,omitempty"`

	ClientCount int          `json:"clientCount,omitempty"`
	FileLimit   int          `json:"fileLimit,omitempty"`
	Members     []roomMember `json:"members,omitempty"`
	Error       string       `json:"error,omitempty"`
	SentAt      string       `json:"sentAt,omitempty"`
}

type roomMember struct {
	ClientID string `json:"clientId"`
	Nickname string `json:"nickname"`
	JoinedAt string `json:"joinedAt"`
}

type inboundEnvelope struct {
	sender  *Client
	payload []byte
}
