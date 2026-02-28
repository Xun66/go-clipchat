# 🚀 ClipChat (Go + WebSocket)

[中文说明](./README.zh.md) | [Live Site](https://clipchat.cc/)

ClipChat is a lightweight, high-performance, and privacy-focused chatroom built with **Go** and **WebSockets**. It is designed for instant communication without the friction of accounts or data persistence.

> Note: This project contains AI-generated code.

## ✨ Key Features

* **Zero-Friction Entry**: No login required. Join via a 4-digit room code and a nickname.
* **Privacy-Centric**:
  * **Stateless Server**: No chat history is stored. Messages exist only for online users.
  * **End-to-End Encryption**: Optional `AES-256-GCM` encryption using the Web Crypto API.
* **Smart Room Logic**: Rooms are created automatically. Duplicate nicknames are handled with automatic numeric suffixes.
* **Robust Messaging**:
  * Supports plain text (up to 100k characters) and file sharing via drag-and-drop.
  * Smart text collapsing for long messages (over 160 characters).
* **Modern UX**
    * **Mobile-friendly**: Fully responsive design for all screen sizes.
    * **Dark Mode**: Native support for dark/light theme switching.
    * **Internationalization**: Support multi-language (EN, ZH, ES, FR, JP).

---

## 🛠️ Quick Start

### 1. Run via Binary

Download the latest `go-clipchat-server` from [GitHub Releases](https://www.google.com/search?q=https://github.com/your-username/repo/releases).

```bash
./go-clipchat-server
```

The server listens on `:8080` by default. Access it at `http://localhost:8080`.

### 2. Build from Source

**Prerequisites**: Go 1.24, Node.js

```bash
# Build Frontend
cd webui
npm install && npm run build

# Build & Run Go Server
cd ..
go build -o go-clipchat-server ./cmd/chatroom
./go-clipchat-server

```

---

## ⚙️ Configuration

ClipChat follows the priority: **CLI Flag > Environment Variable > Default**.

### Server Options

| Flag | Environment Variable | Default | Description |
| --- | --- | --- | --- |
| `-listen-addr` | `LISTEN_ADDR` | `:8080` | HTTP listen address |
| `-base-url` | `BASE_URL` | `/` | Shared route prefix for APIs/static assets |
| `-static-source` | `STATIC_SOURCE` | `""` | Path to external static assets (skips embedding) |
| `-disable-static-serve` | `DISABLE_STATIC_SERVE` | `false` | Set to `true` to disable serving static files |
| - | `WS_ALLOWED_ORIGINS` | `*` | Comma-separated WebSocket origin allowlist |

### Frontend Build (Vite)

These variables are only necessary if you are hosting your own instance and want to optimize for SEO or ads.

* `VITE_SITE_ORIGIN`: Canonical URL (e.g., `https://example.com`)
* `VITE_ENABLE_ADS`: Set to `true` to enable Google AdSense slots.

---

## 📡 WebSocket Protocol

**Connection Endpoint**: `/ws?channel=1234&nickname=Alice`

### Message Payloads (Examples)

<details>
<summary><b>Text Message (Plain)</b></summary>

```json
{
  "type": "text",
  "text": "hello"
}

```

</details>

<details>
<summary><b>Text Message (Encrypted)</b></summary>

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

</details>

<details>
<summary><b>File Message</b></summary>

```json
{
  "type": "file",
  "fileName": "document.pdf",
  "mimeType": "application/pdf",
  "fileBase64": "<base64-content>"
}

```

</details>

---

## ⚖️ Quotas & Limits

To ensure stability, the following limits are enforced:

* **Message Size**: WebSocket single-message limit is **1MB**.
* **Files**:
* $\le 5$ users online: **< 500KB**
* $> 5$ users online: **< 100KB**

* **Text**: 100,000 character limit (plaintext) or **300KB** cap for encrypted payloads.

---

## 📄 License

MIT License. Feel free to fork and modify!
