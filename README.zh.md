# 🚀 ClipChat (Go + WebSocket)

[English](https://www.google.com/search?q=./README.md) | [在线版本](https://clipchat.cc/)

ClipChat 是一款基于 **Go** 和 **WebSocket** 构建的轻量级、高性能且注重隐私的聊天室。它旨在提供即时通讯体验，无需注册账号，不留数据痕迹。

> 说明：本项目包含部分 AI 生成代码。

---

## ✨ 核心特性

* **零门槛接入**：无需注册登录。只需 4 位房间码和昵称即可加入对话。
* **隐私至上**：
  * **无状态服务器**：不存储任何聊天历史。消息仅对当前在线用户可见。
  * **端到端加密**：支持可选的 `AES-256-GCM` 加密（基于 Web Crypto API）。
* **智能房间逻辑**：房间自动创建。支持同名用户，系统会自动添加数字后缀以示区别。
* **强大的消息功能**：
  * 支持纯文本（最高 10 万字符）和拖拽发送文件。
  * 针对长文本（超过 160 字符）提供智能折叠显示。
* **现代体验**
  * **移动端适配**：完美的响应式设计，适配各类屏幕尺寸。
  * **深色模式**：原生支持深色/浅色主题切换。
  * **多语言适配**：支持多语言（中、英、西、法、日）。

---

## 🛠️ 快速上手

### 1. 使用二进制文件运行

从 [GitHub Releases](https://www.google.com/search?q=https://github.com/your-username/repo/releases) 下载适合您平台的 `go-clipchat-server`。

```bash
./go-clipchat-server
```

服务器默认监听 `:8080` 端口。访问 `http://localhost:8080` 即可使用。

### 2. 从源码编译

**前置条件**：Go 1.24, Node.js

```bash
# 编译前端
cd webui
npm install && npm run build

# 编译并运行 Go 服务
cd ..
go build -o go-clipchat-server ./cmd/chatroom
./go-clipchat-server

```

---

## ⚙️ 配置指南

ClipChat 遵循配置优先级：**命令行参数 > 环境变量 > 默认值**。

### 服务端选项

| 参数 | 环境变量 | 默认值 | 描述 |
| --- | --- | --- | --- |
| `-listen-addr` | `LISTEN_ADDR` | `:8080` | HTTP 监听地址 |
| `-base-url` | `BASE_URL` | `/` | API 和静态资源的共享路由前缀 |
| `-static-source` | `STATIC_SOURCE` | `""` | 外部静态资源路径（设置后将跳过内嵌资源） |
| `-disable-static-serve` | `DISABLE_STATIC_SERVE` | `false` | 设置为 `true` 将完全禁用静态文件服务 |
| - | `WS_ALLOWED_ORIGINS` | `*` | WebSocket 允许跨域的 Origin 列表（逗号隔开） |

### 前端构建 (Vite)

以下变量仅在您自行托管并需要优化 SEO 或广告时才需要配置：

* `VITE_SITE_ORIGIN`: 规范域名（例如：`https://example.com`）
* `VITE_ENABLE_ADS`: 设置为 `true` 以启用 Google AdSense 广告位。

---

## 📡 WebSocket 协议

**连接地址**: `/ws?channel=1234&nickname=Alice`

### 消息负载示例

<details>
<summary><b>文本消息 (明文)</b></summary>

```json
{
  "type": "text",
  "text": "hello"
}

```

</details>

<details>
<summary><b>文本消息 (加密)</b></summary>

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
<summary><b>文件消息</b></summary>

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

## ⚖️ 限制说明

为了保证服务稳定性，系统强制执行以下限制：

* **消息体大小**：WebSocket 单条消息上限为 **1MB**。
* **文件传输**：
* 在线人数 $\le 5$ 人时：文件需 **< 500KB**
* 在线人数 $> 5$ 人时：文件需 **< 100KB**

* **文本字数**：纯文本上限 100,000 字符；加密消息解密后上限为 **300KB**。

---

## 📄 开源协议

采用 MIT 协议。欢迎自由分发和修改！
