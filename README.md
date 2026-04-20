# ClipChat (Go + WebSocket)

[中文说明](./README.zh.md)

[Live demo](https://clipchat.cc/)

A chatroom built with Go and WebSocket. Current features:

- No login required. Users only need a 4-digit room code and a nickname.
- Two-step entry flow: fill in room info first, then enter the chat page.
- Rooms are identified by 4-digit numbers and created automatically when missing.
- Duplicate nicknames are allowed in the same room; a numeric suffix is added automatically when needed.
- The server does not persist history. Messages are only visible to online users.
- The left sidebar shows `Room XXXX` and a plain-text online member list with total count.
- `Room XXXX` can be clicked to copy the room code.
- Plain text messages are limited to `100,000` characters, and the counter appears only after reaching 80% of the limit.
- The send button is automatically disabled when the content exceeds the limit.
- When encryption is enabled, the text limit switches to byte mode with a decrypted plaintext cap of `300KB`.
- Long text messages are collapsed to the first 160 characters, with copy and full-preview actions.
- Files can be sent by drag and drop, and the file button is triggered by a small icon.
- File size limits are enforced on both frontend and backend:
  - Online users <= 5: file must be `< 500KB`
  - Online users > 5: file must be `< 100KB`
- Optional encrypted communication:
  - The frontend uses Web Crypto API (`AES-256-GCM`).
  - Encrypted messages carry encryption flags and ciphertext fields in JSON.
  - Receivers support auto decryption, retry decryption, and per-message decryption.
- WebSocket single-message limit: `1MB`
- HTTP POST body limit: `1MB` (if POST handlers are present)
- Five-language i18n: Chinese / English / Spanish / French / Japanese
- GA4 placeholder is wired in: `G-XXXXXXXXXX`

## Run a Release Build

Download the matching `go-clipchat-server` binary from GitHub Releases and run:

```bash
./go-clipchat-server
```

The server listens on `:8080` by default. Open <http://localhost:8080>.

## Local Development / Build From Source

If you build from source, build the frontend assets first and then compile the Go server. The frontend output goes to `webui/dist`, and `static_bundle.go` embeds it into the final binary.

```bash
cd webui
npm install
npm run build

cd ..
go build -o go-clipchat-server ./cmd/chatroom
```

For development, you can also run:

```bash
go run ./cmd/chatroom
```

The server listens on `:8080` by default. Open <http://localhost:8080>.

## Flags and Environment Variables

Priority: `CLI flag > ENV > default`.

- `LISTEN_ADDR` / `-listen-addr`
  - HTTP listen address. Default: `:8080`.
- `BASE_URL` / `-base-url`
  - Shared route prefix for APIs and static assets.
  - Empty means root path.
  - Example: when set to `/chat`, main routes become `/chat/en/`, `/chat/en/about/`, `/chat/en/privacy/`, `/chat/en/room/*`, and `/chat/ws`.
- `STATIC_SOURCE` / `-static-source`
  - Static directory path used instead of embedded assets.
  - Empty means the binary serves embedded assets.
  - When set, it must point to a directory containing `index.html`, such as `webui/dist`.
- `DISABLE_STATIC_SERVE` / `-disable-static-serve`
  - Set to `1` or `true` to disable static route registration entirely.

Other optional environment variables:

- `WS_ALLOWED_ORIGINS`: comma-separated WebSocket `Origin` allowlist. Supports `*`.
  - Example: `WS_ALLOWED_ORIGINS=https://chat.example.com,https://admin.example.com`

## WebSocket Protocol

Connection URL:

```text
/ws?channel=1234&nickname=Alice
```

If `BASE_URL=/chat`, the WebSocket endpoint becomes:

```text
/chat/ws?channel=1234&nickname=Alice
```

## Migration Notes

There is no business data to migrate.

Reason: the current server is stateless and does not store chat history, user profiles, room state, or any other persistent business data. After a restart, in-memory presence disappears by design.

What you do need to migrate is deployment configuration:

1. If you previously used `-addr`, switch to `-listen-addr`.
2. If you use a prefixed `BASE_URL` such as `/chat`, all clients and reverse proxies must connect to `/chat/ws` instead of `/ws`.
3. If Nginx, Caddy, Traefik, or a CDN separately forwards `/ws`, update that rule to the prefixed path such as `/chat/ws`.
4. If you build the binary yourself, run `cd webui && npm run build` first, confirm the assets are in `webui/dist`, then run `go build -o go-clipchat-server ./cmd/chatroom`.

## Frontend Build Environment Variables (SEO Site)

Note: for the open-source default case, running the binary is enough. These SEO-related domain settings are only needed when you build and operate your own site.

- `VITE_SITE_ORIGIN`
  - Used to generate `canonical`, `og:url`, and `sitemap.xml`.
  - Default: `https://example.com`
- `VITE_SITE_BASE_PATH`
  - Path prefix used for SEO URLs. Default: `/`.
- `VITE_ENABLE_ADS`
  - Whether to enable frontend ad slots. Default: `false`.
  - Only takes effect during frontend build.
- `VITE_GOOGLE_ADS_CLIENT`
  - Google AdSense `ca-pub-...` client id.
- `VITE_GOOGLE_ADS_LEFT_SLOT`
  - Left ad slot id.
- `VITE_GOOGLE_ADS_RIGHT_SLOT`
  - Right ad slot id.

Provided files:

- `webui/.env.template` (default `example.com`)
- `webui/.env.local` (local `clipchat.cc` example)

### Text Message (Plaintext)

```json
{
  "type": "text",
  "text": "hello"
}
```

### Text Message (Encrypted)

```json
{
  "type": "text",
  "encrypted": true,
  "algorithm": "AES-256-GCM",
  "nonce": "<base64>",
  "cipherText": "<base64>",
  "textBytes": 5
}
```

### File Message (Plaintext)

```json
{
  "type": "file",
  "fileName": "a.txt",
  "mimeType": "text/plain",
  "fileBase64": "<base64-content>"
}
```

### File Message (Encrypted)

```json
{
  "type": "file",
  "fileName": "a.txt",
  "mimeType": "text/plain",
  "fileSize": 1024,
  "encrypted": true,
  "algorithm": "AES-256-GCM",
  "nonce": "<base64>",
  "cipherText": "<base64>"
}
```

### Heartbeat Message (Sent by Frontend Every 30 Seconds)

```json
{
  "type": "heartbeat_ping"
}
```

### Server Message Types

- `self`
- `room_info`
- `heartbeat_pong`
- `system` (`systemEvent`: `self_join` / `online_count` / `join` / `leave`)
- `error`
- `text`
- `file`
