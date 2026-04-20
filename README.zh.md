# ClipChat (Go + WebSocket)

[English README](./README.md)

[在线体验](https://clipchat.cc/)

一个基于 Go + WebSocket 的聊天室实现，当前版本特性：

- 无登录，进入前只需输入 4 位频道口令和昵称。
- 两步式进入：先填写信息，再进入聊天页。
- 频道按 4 位数字区分；不存在则自动创建。
- 同频道昵称可重复（重复时会自动拼接数字）。
- 服务端不保存历史；仅在线用户可见消息。
- 左侧实时显示 `Room XXXX` 与在线成员纯文本列表（含总人数）。
- `Room XXXX` 支持点击复制频道口令。
- 长文本限制为 `100,000` 字符；计数在达到 80% 后才显示。
- 超长时发送按钮自动灰显禁用。
- 开启加密通信后，文本限制切换为字节模式（解密后明文上限 `300KB`）。
- 长文本消息折叠显示前 160 字符，并支持复制 / 弹窗查看全文。
- 文件支持拖拽发送；文件按钮为小图标触发。
- 文件大小限制（前后端均检查）：
  - 在线人数 <= 5：文件必须 `< 500KB`
  - 在线人数 > 5：文件必须 `< 100KB`
- 加密通信开关：
  - 前端使用 Web Crypto API（AES-256-GCM）。
  - 加密后消息会在 JSON 中携带加密标记和密文字段。
  - 接收端支持自动解密、回溯解密、单条解密。
- WebSocket 单消息上限：`1MB`。
- HTTP POST Body 限制：`1MB`（如存在 POST handler）。
- 五语言国际化：中文 / 英文 / 西班牙语 / 法语 / 日语。
- GA4 占位已接入：`G-XXXXXXXXXX`。

## 部署运行

从 GitHub Releases 获取对应平台的 `go-clipchat-server` 后，直接运行：

```bash
./go-clipchat-server
```

默认监听 `:8080`，访问 <http://localhost:8080>。

## 本地开发 / 自行构建

如果你是自己从源码构建，需要先构建前端资源，再编译 Go 服务端；前端产物会输出到 `webui/dist`，随后由 `static_bundle.go` 一并嵌入二进制中。

```bash
cd webui
npm install
npm run build

cd ..
go build -o go-clipchat-server ./cmd/chatroom
```

开发时也可以直接运行：

```bash
go run ./cmd/chatroom
```

默认监听 `:8080`，访问 <http://localhost:8080>。

## 启动参数与环境变量

配置优先级：`CLI flag > ENV > 默认值`。

- `LISTEN_ADDR` / `-listen-addr`
  - HTTP 监听地址，默认 `:8080`。
- `BASE_URL` / `-base-url`
  - API 与静态资源共用的路由前缀。
  - 为空代表根目录。
  - 示例：`/chat` 时，主要路由会变为 `/chat/en/`、`/chat/en/about/`、`/chat/en/privacy/`、`/chat/en/room/*`、`/chat/ws`。
- `STATIC_SOURCE` / `-static-source`
  - 静态目录路径（用于替代内置打包资源）。
  - 为空时使用二进制内置的静态资源。
  - 非空时必须是包含 `index.html` 的目录，例如本地构建后的 `webui/dist`。
- `DISABLE_STATIC_SERVE` / `-disable-static-serve`
  - 设为 `1`（或 `true`）时，完全禁用静态路由注册。

其他可选环境变量：

- `WS_ALLOWED_ORIGINS`：WebSocket `Origin` 白名单，逗号分隔；支持 `*`。
  - 例如：`WS_ALLOWED_ORIGINS=https://chat.example.com,https://admin.example.com`

## WebSocket 协议

连接地址：

```text
/ws?channel=1234&nickname=Alice
```

若设置 `BASE_URL=/chat`，则前缀路由为：

```text
/chat/ws?channel=1234&nickname=Alice
```

## 升级迁移说明

这次没有需要迁移的业务数据。

原因很简单：当前服务端不落库，不保存聊天记录、用户资料、频道状态或其他持久化业务数据；重启进程后，内存中的在线状态本来就会消失。

你真正需要迁移的是部署配置：

1. 如果以前启动参数里用了 `-addr`，改成 `-listen-addr`。
2. 如果设置了 `BASE_URL=/chat` 这类前缀，所有客户端和反向代理都必须改连 `/chat/ws`，不要再连根路径 `/ws`。
3. 如果 Nginx、Caddy、Traefik 或 CDN 单独转发了 `/ws`，把规则改成对应的带前缀路径，例如 `/chat/ws`。
4. 如果你自己构建二进制，先执行 `cd webui && npm run build`，确认静态资源输出到 `webui/dist`，再执行 `go build -o go-clipchat-server ./cmd/chatroom`。

## 前端构建环境变量（SEO 站点）

说明：开源默认场景下，直接运行二进制即可使用功能；SEO 相关域名仅在你管理站点构建时需要。

- `VITE_SITE_ORIGIN`
  - 用于生成 `canonical` / `og:url` / `sitemap.xml`。
  - 默认：`https://example.com`
- `VITE_SITE_BASE_PATH`
  - 用于生成 SEO URL 的路径前缀，默认 `/`。
- `VITE_ENABLE_ADS`
  - 是否启用前端广告位，默认 `false`。
  - 仅在前端构建时生效。
- `VITE_GOOGLE_ADS_CLIENT`
  - Google AdSense `ca-pub-...` client id。
- `VITE_GOOGLE_ADS_LEFT_SLOT`
  - 左侧广告位 slot id。
- `VITE_GOOGLE_ADS_RIGHT_SLOT`
  - 右侧广告位 slot id。

已提供：

- `webui/.env.template`（默认 `example.com`）
- `webui/.env.local`（本地 `clipchat.cc` 示例）

### 文本消息（明文）

```json
{
  "type": "text",
  "text": "hello"
}
```

### 文本消息（加密）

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

### 文件消息（明文）

```json
{
  "type": "file",
  "fileName": "a.txt",
  "mimeType": "text/plain",
  "fileBase64": "<base64-content>"
}
```

### 文件消息（加密）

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

### 心跳消息（前端每 30 秒）

```json
{
  "type": "heartbeat_ping"
}
```

### 服务端下发类型

- `self`
- `room_info`
- `heartbeat_pong`
- `system`（含 `systemEvent`: `self_join` / `online_count` / `join` / `leave`）
- `error`
- `text`
- `file`
