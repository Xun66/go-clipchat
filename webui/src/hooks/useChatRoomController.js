import { useEffect, useMemo, useRef, useState } from 'react'
import { DEFAULT_FILE_LIMIT, MAX_TEXT_BYTES, MAX_TEXT_CHARS } from '../constants'
import { readFileAsBase64, readFileAsBytes } from '../utils/file'
import { t } from '../i18n'
import {
  AES_GCM_ALGORITHM,
  deriveCryptoKey,
  encryptBytes,
  encryptText,
  textByteCount
} from '../utils/crypto'
import {
  buildInviteLink,
  clearHashSession,
  isValidChannelCode,
  loadLastModifiedNickname,
  normalizeChannelCode,
  normalizeNickname,
  parseHashSession,
  randomChannelCode,
  randomNickname,
  saveLastModifiedNickname,
  updateHashSession
} from '../utils/session'
import { buildLandingPath, joinBasePath } from '../utils/path'
import { generateRandomPassword } from '../utils/password'
import useChatCrypto from './useChatCrypto'

const HEARTBEAT_INTERVAL_MS = 30000
const RECONNECT_INITIAL_DELAY_MS = 1200
const RECONNECT_MAX_DELAY_MS = 12000
const RECONNECT_MAX_ATTEMPTS = 6
const IDLE_DISCONNECT_MS = 10 * 60 * 1000

function nowISO() {
  return new Date().toISOString()
}

export default function useChatRoomController({ basePath, initialLang, pushToast }) {
  const wsRef = useRef(null)
  const nextMessageIdRef = useRef(1)
  const manualDisconnectRef = useRef(false)
  const dragDepthRef = useRef(0)
  const heartbeatTimerRef = useRef(null)
  const reconnectTimerRef = useRef(null)
  const reconnectAttemptRef = useRef(0)
  const reconnectingRef = useRef(false)
  const reconnectSessionRef = useRef({ channel: '', nickname: '' })
  const connectedAtRef = useRef(0)
  const lastActiveAtRef = useRef(Date.now())
  const connectionTokenRef = useRef(0)
  const hasEverConnectedRef = useRef(false)
  const storedNicknameRef = useRef(loadLastModifiedNickname())
  const hasStoredNicknameRef = useRef(storedNicknameRef.current !== '')

  const [screen, setScreen] = useState('login')
  const [channelInput, setChannelInput] = useState('')
  const [nicknameInput, setNicknameInput] = useState('')
  const [loginNotice, setLoginNotice] = useState({ text: '', isError: false })
  const [joining, setJoining] = useState(false)

  const [connected, setConnected] = useState(false)
  const [reconnecting, setReconnecting] = useState(false)
  const [reconnectAttempt, setReconnectAttempt] = useState(0)
  const [session, setSession] = useState({ channel: '', nickname: '', clientId: '' })
  const [members, setMembers] = useState([])
  const [clientCount, setClientCount] = useState(0)
  const [fileLimit, setFileLimit] = useState(DEFAULT_FILE_LIMIT)
  const [knownNames, setKnownNames] = useState({})

  const [messages, setMessages] = useState([])
  const [textInput, setTextInput] = useState('')
  const [dragActive, setDragActive] = useState(false)
  const [nowMs, setNowMs] = useState(Date.now())

  const [renameOpen, setRenameOpen] = useState(false)
  const [renameDraft, setRenameDraft] = useState('')
  const [renameNotice, setRenameNotice] = useState('')
  const [decryptModalOpen, setDecryptModalOpen] = useState(false)
  const [decryptTargetId, setDecryptTargetId] = useState(null)
  const [decryptPassword, setDecryptPassword] = useState('')
  const [decryptNotice, setDecryptNotice] = useState('')

  const [lang, setLang] = useState(initialLang)

  const tr = (key, vars) => t(lang, key, vars)

  const {
    cryptoModalOpen,
    setCryptoModalOpen,
    cryptoEnabled,
    cryptoPassword,
    cryptoDraftEnabled,
    setCryptoDraftEnabled,
    cryptoDraftPassword,
    setCryptoDraftPassword,
    cryptoNotice,
    setCryptoNotice,
    cryptoEnabledRef,
    cryptoKeyRef,
    translateServerError,
    attemptDecryptMessage,
    disableCrypto,
    applyCryptoPassword,
    openCryptoModal
  } = useChatCrypto({
    tr,
    messages,
    setMessages,
    pushToast
  })

  const textCount = useMemo(() => Array.from(textInput).length, [textInput])
  const textBytes = useMemo(() => textByteCount(textInput), [textInput])
  const textCounterMode = cryptoEnabled ? 'bytes' : 'chars'
  const textLimit = cryptoEnabled ? MAX_TEXT_BYTES : MAX_TEXT_CHARS
  const textUnitCount = cryptoEnabled ? textBytes : textCount
  const overTextLimit = textUnitCount > textLimit
  const canSend = connected && textInput.trim() !== '' && !overTextLimit
  const roomJoinCode = session.channel || channelInput || '----'
  const inviteLink = useMemo(
    () => buildInviteLink(session.channel, {
      lang,
      basePath,
      cryptoKey: cryptoEnabled ? cryptoPassword : ''
    }),
    [basePath, cryptoEnabled, cryptoPassword, lang, session.channel]
  )

  function getPreferredNickname(fallback = '') {
    return storedNicknameRef.current || normalizeNickname(fallback) || randomNickname()
  }

  function rememberLastModifiedNickname(raw) {
    const nickname = normalizeNickname(raw)
    if (!nickname) {
      return
    }
    saveLastModifiedNickname(nickname)
    storedNicknameRef.current = nickname
    hasStoredNicknameRef.current = true
  }

  function pushMessage(message) {
    const id = nextMessageIdRef.current
    nextMessageIdRef.current += 1
    setMessages((prev) => {
      const next = [...prev, { id, ...message }]
      if (next.length > 800) {
        next.shift()
      }
      return next
    })
    return id
  }

  function resetRoomState() {
    nextMessageIdRef.current = 1
    setSession((prev) => ({ ...prev, clientId: '' }))
    setMembers([])
    setClientCount(0)
    setFileLimit(DEFAULT_FILE_LIMIT)
    setKnownNames({})
    setMessages([])
    setTextInput('')
    setDragActive(false)
    dragDepthRef.current = 0
  }

  function mergeKnownNames(nextMembers) {
    setKnownNames((prev) => {
      const merged = { ...prev }
      nextMembers.forEach((member) => {
        const id = String(member.clientId || '')
        if (!id) {
          return
        }
        merged[id] = String(member.nickname || merged[id] || '')
      })
      return merged
    })
  }

  function resolveName(message) {
    const senderId = String(message.clientId || '')
    return knownNames[senderId] || message.nickname || '-'
  }

  function stopHeartbeatTimer() {
    if (heartbeatTimerRef.current !== null) {
      window.clearInterval(heartbeatTimerRef.current)
      heartbeatTimerRef.current = null
    }
  }

  function sendHeartbeat(conn) {
    if (!conn || conn.readyState !== WebSocket.OPEN) {
      return
    }
    conn.send(JSON.stringify({
      type: 'heartbeat_ping',
      sentAt: nowISO()
    }))
  }

  function startHeartbeatTimer(conn) {
    stopHeartbeatTimer()
    heartbeatTimerRef.current = window.setInterval(() => {
      try {
        sendHeartbeat(conn)
      } catch {
        // ignore transient socket errors
      }
    }, HEARTBEAT_INTERVAL_MS)
  }

  function closeSocket() {
    const current = wsRef.current
    if (!current) {
      return
    }
    stopHeartbeatTimer()
    wsRef.current = null
    current.close()
  }

  function stopReconnectTimer() {
    if (reconnectTimerRef.current !== null) {
      window.clearTimeout(reconnectTimerRef.current)
      reconnectTimerRef.current = null
    }
  }

  function resetReconnectState() {
    stopReconnectTimer()
    reconnectAttemptRef.current = 0
    reconnectingRef.current = false
    setReconnectAttempt(0)
    setReconnecting(false)
  }

  function getReconnectCredentials() {
    const channel = normalizeChannelCode(session.channel || channelInput)
    const nickname = normalizeNickname(session.nickname || nicknameInput || getPreferredNickname())
    if (!isValidChannelCode(channel) || !nickname) {
      return null
    }
    return { channel, nickname }
  }

  function showDisconnectedView({ preserveRoomState = false } = {}) {
    resetReconnectState()
    setScreen('login')
    if (!preserveRoomState) {
      resetRoomState()
    }
    const nextNickname = normalizeNickname(session.nickname || nicknameInput || getPreferredNickname())
    if (nextNickname) {
      setNicknameInput(nextNickname)
    }
    setLoginNotice({ text: tr('connectionClosed'), isError: true })
  }

  function shouldShowDisconnectedView(nextAttempt) {
    if (nextAttempt < RECONNECT_MAX_ATTEMPTS) {
      return false
    }
    return (Date.now() - lastActiveAtRef.current) > IDLE_DISCONNECT_MS
  }

  function scheduleReconnect() {
    const nextAttempt = reconnectAttemptRef.current + 1
    reconnectAttemptRef.current = nextAttempt
    setReconnectAttempt(nextAttempt)

    if (shouldShowDisconnectedView(nextAttempt)) {
      showDisconnectedView()
      return
    }

    const delay = Math.min(
      RECONNECT_MAX_DELAY_MS,
      Math.floor(RECONNECT_INITIAL_DELAY_MS * (2 ** Math.max(0, nextAttempt - 1)))
    )

    stopReconnectTimer()
    reconnectTimerRef.current = window.setTimeout(() => {
      connect(reconnectSessionRef.current, {
        preserveState: true,
        isReconnectAttempt: true
      })
    }, delay)
  }

  function startAutoReconnect() {
    const credentials = getReconnectCredentials()
    if (!credentials) {
      showDisconnectedView()
      return
    }
    reconnectSessionRef.current = credentials

    if (!reconnectingRef.current) {
      reconnectingRef.current = true
      setReconnecting(true)
      reconnectAttemptRef.current = 0
      setReconnectAttempt(0)
      setDragActive(false)
      dragDepthRef.current = 0
      pushMessage({
        kind: 'system',
        text: tr('reconnecting'),
        sentAt: nowISO(),
        isError: false
      })
    }

    scheduleReconnect()
  }

  function shouldSkipReconnectByRoomDuration() {
    if (connectedAtRef.current <= 0) {
      return false
    }
    return (Date.now() - connectedAtRef.current) > IDLE_DISCONNECT_MS
  }

  function connect(override = {}, options = {}) {
    const { preserveState = false, isReconnectAttempt = false } = options
    const channel = normalizeChannelCode(override.channel ?? channelInput)
    const nickname = normalizeNickname(override.nickname ?? nicknameInput)
    setChannelInput(channel)
    setNicknameInput(nickname)
    reconnectSessionRef.current = { channel, nickname }

    if (!isValidChannelCode(channel)) {
      setJoining(false)
      if (!isReconnectAttempt) {
        setLoginNotice({ text: tr('channelCodeInvalid'), isError: true })
      }
      return
    }
    if (!nickname) {
      setJoining(false)
      if (!isReconnectAttempt) {
        setLoginNotice({ text: tr('nicknameEmpty'), isError: true })
      }
      return
    }

    if (wsRef.current && (wsRef.current.readyState === WebSocket.OPEN || wsRef.current.readyState === WebSocket.CONNECTING)) {
      manualDisconnectRef.current = true
      closeSocket()
    }

    manualDisconnectRef.current = false
    stopReconnectTimer()
    const connectionToken = connectionTokenRef.current + 1
    connectionTokenRef.current = connectionToken

    if (!preserveState) {
      hasEverConnectedRef.current = false
      setJoining(true)
      setLoginNotice({ text: tr('connecting'), isError: false })
      setSession({ channel, nickname, clientId: '' })
      resetRoomState()
    } else {
      setJoining(!isReconnectAttempt)
      if (!isReconnectAttempt) {
        setLoginNotice({ text: tr('connecting'), isError: false })
      }
      setSession((prev) => ({ ...prev, channel, nickname }))
    }

    const wsURL = new URL(
      joinBasePath(basePath, `ws?channel=${encodeURIComponent(channel)}&nickname=${encodeURIComponent(nickname)}`),
      window.location.origin
    )
    const conn = new WebSocket(wsURL)
    wsRef.current = conn

    conn.onopen = () => {
      if (connectionToken !== connectionTokenRef.current) {
        return
      }
      startHeartbeatTimer(conn)
      sendHeartbeat(conn)
      setJoining(false)
      setConnected(true)
      setScreen('chat')
      hasEverConnectedRef.current = true
      connectedAtRef.current = Date.now()
      lastActiveAtRef.current = Date.now()
      updateHashSession(channel, { lang, basePath })
      setLoginNotice({ text: '', isError: false })

      if (reconnectingRef.current) {
        pushMessage({
          kind: 'system',
          text: tr('reconnected'),
          sentAt: nowISO(),
          isError: false
        })
      }
      resetReconnectState()
    }

    conn.onclose = () => {
      if (connectionToken !== connectionTokenRef.current) {
        return
      }
      stopHeartbeatTimer()
      const manual = manualDisconnectRef.current
      setJoining(false)
      setConnected(false)
      wsRef.current = null
      manualDisconnectRef.current = false

      if (manual) {
        setLoginNotice({ text: '', isError: false })
        return
      }

      if (!hasEverConnectedRef.current) {
        setScreen('login')
        resetRoomState()
        setNicknameInput(getPreferredNickname())
        setLoginNotice({ text: tr('connectionClosed'), isError: true })
        return
      }

      if (shouldSkipReconnectByRoomDuration()) {
        showDisconnectedView({ preserveRoomState: true })
        return
      }

      startAutoReconnect()
    }

    conn.onerror = () => {
      if (connectionToken !== connectionTokenRef.current) {
        return
      }
      setJoining(false)
      if (!isReconnectAttempt && !hasEverConnectedRef.current) {
        setLoginNotice({ text: tr('wsError'), isError: true })
      }
    }

    conn.onmessage = (event) => {
      if (connectionToken !== connectionTokenRef.current) {
        return
      }
      let payload
      try {
        payload = JSON.parse(event.data)
      } catch {
        pushMessage({ kind: 'system', isError: true, text: tr('invalidMessage'), sentAt: nowISO() })
        return
      }

      if (typeof payload.clientCount === 'number') {
        setClientCount(payload.clientCount)
      }
      if (typeof payload.fileLimit === 'number' && payload.fileLimit > 0) {
        setFileLimit(payload.fileLimit)
      }
      if (Array.isArray(payload.members)) {
        setMembers(payload.members)
        mergeKnownNames(payload.members)
      }

      switch (payload.type) {
        case 'self': {
          const clientId = String(payload.clientId || '')
          const serverNickname = normalizeNickname(payload.nickname || nickname)
          setSession((prev) => ({ ...prev, clientId, nickname: serverNickname }))
          setNicknameInput(serverNickname)
          if (!hasStoredNicknameRef.current && serverNickname) {
            rememberLastModifiedNickname(serverNickname)
          }
          if (clientId) {
            setKnownNames((prev) => ({ ...prev, [clientId]: serverNickname }))
          }
          break
        }
        case 'room_info':
          break
        case 'heartbeat_pong':
          break
        case 'system':
          pushMessage({
            kind: 'system',
            systemEvent: payload.systemEvent || '',
            nickname: payload.nickname || '',
            text: payload.text || '',
            clientCount: payload.clientCount || 0,
            sentAt: payload.sentAt || nowISO(),
            isError: false
          })
          break
        case 'error':
          pushMessage({
            kind: 'system',
            text: translateServerError(payload.error),
            sentAt: payload.sentAt || nowISO(),
            isError: true
          })
          break
        case 'text': {
          const clientId = String(payload.clientId || '')
          const nicknameFromPayload = String(payload.nickname || '')
          if (clientId && nicknameFromPayload) {
            setKnownNames((prev) => ({ ...prev, [clientId]: nicknameFromPayload }))
          }
          const message = {
            kind: 'text',
            clientId,
            nickname: nicknameFromPayload,
            text: payload.text || '',
            textBytes: Number(payload.textBytes || 0),
            encrypted: Boolean(payload.encrypted),
            decryptState: 'unlocked',
            nonce: payload.nonce || '',
            cipherText: payload.cipherText || '',
            algorithm: payload.algorithm || '',
            sentAt: payload.sentAt || nowISO()
          }
          if (message.encrypted) {
            message.decryptState = 'locked'
            message.text = ''
          }
          const messageId = pushMessage(message)
          if (message.encrypted && cryptoEnabledRef.current && cryptoKeyRef.current) {
            void attemptDecryptMessage({ ...message, id: messageId }, cryptoKeyRef.current, true)
          }
          break
        }
        case 'file': {
          const clientId = String(payload.clientId || '')
          const nicknameFromPayload = String(payload.nickname || '')
          if (clientId && nicknameFromPayload) {
            setKnownNames((prev) => ({ ...prev, [clientId]: nicknameFromPayload }))
          }
          const message = {
            kind: 'file',
            clientId,
            nickname: nicknameFromPayload,
            fileName: payload.fileName || 'file.bin',
            mimeType: payload.mimeType || 'application/octet-stream',
            fileBase64: payload.fileBase64 || '',
            fileSize: Number(payload.fileSize || 0),
            encrypted: Boolean(payload.encrypted),
            decryptState: 'unlocked',
            nonce: payload.nonce || '',
            cipherText: payload.cipherText || '',
            algorithm: payload.algorithm || '',
            sentAt: payload.sentAt || nowISO()
          }
          if (message.encrypted) {
            message.decryptState = 'locked'
            message.fileBase64 = ''
          }
          const messageId = pushMessage(message)
          if (message.encrypted && cryptoEnabledRef.current && cryptoKeyRef.current) {
            void attemptDecryptMessage({ ...message, id: messageId }, cryptoKeyRef.current, true)
          }
          break
        }
        default:
          pushMessage({ kind: 'system', isError: true, text: tr('unknownMessageType'), sentAt: nowISO() })
          break
      }
    }
  }

  function leaveRoom() {
    resetReconnectState()
    hasEverConnectedRef.current = false
    manualDisconnectRef.current = true
    setJoining(false)
    clearHashSession({ lang, basePath })
    closeSocket()
    window.location.assign(buildLandingPath(basePath, lang))
  }

  function retryJoin() {
    connect(
      {
        channel: channelInput,
        nickname: nicknameInput || getPreferredNickname()
      },
      {
        preserveState: true,
        isReconnectAttempt: false
      }
    )
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text)
      pushToast(tr('copiedToClipboard'), 'success')
    } catch {
      pushToast(tr('copyFailed'), 'error')
    }
  }

  async function copyRoomCode() {
    if (!session.channel) {
      return
    }
    await copyText(session.channel)
  }

  async function copyInviteLink() {
    const link = inviteLink
    if (!link) {
      pushToast(tr('copyFailed'), 'error')
      return
    }
    try {
      await navigator.clipboard.writeText(link)
      pushToast(tr('copiedInviteLink'), 'success')
    } catch {
      pushToast(tr('copyFailed'), 'error')
    }
  }

  function openRename() {
    const currentSelfName = knownNames[session.clientId] || session.nickname
    setRenameDraft(currentSelfName)
    setRenameNotice('')
    setRenameOpen(true)
  }

  function confirmRename() {
    const current = wsRef.current
    if (!current || current.readyState !== WebSocket.OPEN) {
      setRenameNotice(tr('notConnected'))
      return
    }

    const next = normalizeNickname(renameDraft)
    if (!next) {
      setRenameNotice(tr('nicknameEmpty'))
      return
    }

    rememberLastModifiedNickname(next)
    current.send(JSON.stringify({ type: 'rename', nickname: next }))
    setRenameOpen(false)
    setRenameNotice('')
  }

  async function confirmCrypto() {
    const draftPassword = String(cryptoDraftPassword || '').trim()
    if (!cryptoDraftEnabled) {
      disableCrypto({ keepDraftPassword: true })
      setCryptoNotice('')
      setCryptoModalOpen(false)
      const currentChannel = session.channel || channelInput
      if (isValidChannelCode(currentChannel)) {
        updateHashSession(currentChannel, {
          lang,
          basePath,
          cryptoKey: ''
        })
      }
      return
    }

    if (!draftPassword) {
      setCryptoNotice(tr('cryptoPasswordRequired'))
      return
    }

    const ok = await applyCryptoPassword(draftPassword, { setDraft: true })
    if (!ok) {
      setCryptoNotice(tr('cryptoUnsupported'))
      return
    }

    setCryptoNotice('')
    setCryptoModalOpen(false)
    const currentChannel = session.channel || channelInput
    if (isValidChannelCode(currentChannel)) {
      updateHashSession(currentChannel, {
        lang,
        basePath,
        cryptoKey: draftPassword
      })
    }
  }

  function generateCryptoPassword() {
    setCryptoDraftPassword(generateRandomPassword())
    if (cryptoNotice) {
      setCryptoNotice('')
    }
  }

  function copyCryptoPassword() {
    if (!cryptoDraftPassword.trim()) {
      return
    }
    void copyText(cryptoDraftPassword)
  }

  function openDecryptModal(messageId) {
    const target = messages.find((message) => message.id === messageId)
    if (!target || !target.encrypted || target.decryptState === 'unlocked') {
      return
    }
    setDecryptTargetId(messageId)
    setDecryptPassword('')
    setDecryptNotice('')
    setDecryptModalOpen(true)
  }

  function closeDecryptModal() {
    setDecryptModalOpen(false)
    setDecryptTargetId(null)
    setDecryptPassword('')
    setDecryptNotice('')
  }

  async function confirmDecryptSingle() {
    const target = messages.find((message) => message.id === decryptTargetId)
    if (!target || !target.encrypted) {
      setDecryptNotice(tr('decryptInvalid'))
      return
    }

    const password = String(decryptPassword || '').trim()
    if (!password) {
      setDecryptNotice(tr('decryptPasswordRequired'))
      return
    }

    try {
      const key = await deriveCryptoKey(password)
      const ok = await attemptDecryptMessage(target, key, false)
      if (ok) {
        closeDecryptModal()
        return
      }
      setMessages((prev) => prev.map((item) => (
        item.id === target.id ? { ...item, decryptState: 'failed' } : item
      )))
      setDecryptNotice(tr('decryptWrongPassword'))
    } catch {
      setMessages((prev) => prev.map((item) => (
        item.id === target.id ? { ...item, decryptState: 'failed' } : item
      )))
      setDecryptNotice(tr('decryptWrongPassword'))
    }
  }

  async function sendText() {
    const current = wsRef.current
    if (!current || current.readyState !== WebSocket.OPEN) {
      pushMessage({ kind: 'system', isError: true, text: tr('enterChannelFirst'), sentAt: nowISO() })
      return
    }

    const value = textInput
    const currentChars = Array.from(value).length
    const currentBytes = textByteCount(value)
    if (!value.trim()) {
      pushMessage({ kind: 'system', isError: true, text: tr('textEmpty'), sentAt: nowISO() })
      return
    }

    if (cryptoEnabledRef.current) {
      const key = cryptoKeyRef.current
      if (!key) {
        pushMessage({ kind: 'system', isError: true, text: tr('cryptoUnsupported'), sentAt: nowISO() })
        return
      }
      if (currentBytes > MAX_TEXT_BYTES) {
        pushMessage({ kind: 'system', isError: true, text: tr('textTooLongBytes'), sentAt: nowISO() })
        return
      }
      try {
        const encrypted = await encryptText(value, key)
        current.send(
          JSON.stringify({
            type: 'text',
            encrypted: true,
            algorithm: AES_GCM_ALGORITHM,
            nonce: encrypted.nonce,
            cipherText: encrypted.cipherText,
            textBytes: currentBytes
          })
        )
        setTextInput('')
      } catch {
        pushMessage({ kind: 'system', isError: true, text: tr('fileEncodeFailed'), sentAt: nowISO() })
      }
      return
    }

    if (currentChars > MAX_TEXT_CHARS) {
      pushMessage({ kind: 'system', isError: true, text: tr('textTooLong'), sentAt: nowISO() })
      return
    }

    current.send(JSON.stringify({ type: 'text', text: value }))
    setTextInput('')
  }

  async function sendFile(file) {
    const current = wsRef.current
    if (!current || current.readyState !== WebSocket.OPEN) {
      pushToast(tr('enterChannelFirst'), 'error')
      return
    }

    if (!file) {
      pushToast(tr('chooseFile'), 'error')
      return
    }

    if (file.size >= fileLimit) {
      pushToast(tr('fileTooLarge', { kb: Math.floor(fileLimit / 1024) }), 'error')
      return
    }

    if (cryptoEnabledRef.current) {
      const key = cryptoKeyRef.current
      if (!key) {
        pushToast(tr('cryptoUnsupported'), 'error')
        return
      }
      try {
        const bytes = await readFileAsBytes(file)
        const encrypted = await encryptBytes(bytes, key)
        current.send(
          JSON.stringify({
            type: 'file',
            fileName: file.name,
            mimeType: file.type || 'application/octet-stream',
            fileSize: bytes.length,
            encrypted: true,
            algorithm: AES_GCM_ALGORITHM,
            nonce: encrypted.nonce,
            cipherText: encrypted.cipherText
          })
        )
      } catch {
        pushToast(tr('fileEncodeFailed'), 'error')
      }
      return
    }

    try {
      const fileBase64 = await readFileAsBase64(file)
      current.send(
        JSON.stringify({
          type: 'file',
          fileName: file.name,
          mimeType: file.type || 'application/octet-stream',
          fileBase64
        })
      )
    } catch {
      pushToast(tr('fileReadFailed'), 'error')
    }
  }

  function pickFile() {
    const input = document.getElementById('fileInput')
    if (input) {
      input.click()
    }
  }

  function onFileInputChange(event) {
    const file = event.target.files && event.target.files[0]
    event.target.value = ''
    if (!file) {
      return
    }
    void sendFile(file)
  }

  function onDragEnter(event) {
    if (!connected) {
      return
    }
    event.preventDefault()
    dragDepthRef.current += 1
    setDragActive(true)
  }

  function onDragOver(event) {
    if (!connected) {
      return
    }
    event.preventDefault()
  }

  function onDragLeave(event) {
    if (!connected) {
      return
    }
    event.preventDefault()
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1)
    if (dragDepthRef.current === 0) {
      setDragActive(false)
    }
  }

  function onDrop(event) {
    if (!connected) {
      return
    }
    event.preventDefault()
    dragDepthRef.current = 0
    setDragActive(false)

    const files = event.dataTransfer && event.dataTransfer.files
    if (!files || files.length === 0) {
      return
    }
    void sendFile(files[0])
  }

  useEffect(() => {
    const markUserActive = () => {
      lastActiveAtRef.current = Date.now()
    }
    const onVisibilityChange = () => {
      if (!document.hidden) {
        markUserActive()
      }
    }

    markUserActive()
    window.addEventListener('pointerdown', markUserActive, { passive: true })
    window.addEventListener('keydown', markUserActive, { passive: true })
    window.addEventListener('touchstart', markUserActive, { passive: true })
    window.addEventListener('mousemove', markUserActive, { passive: true })
    window.addEventListener('focus', markUserActive)
    document.addEventListener('visibilitychange', onVisibilityChange)

    return () => {
      window.removeEventListener('pointerdown', markUserActive)
      window.removeEventListener('keydown', markUserActive)
      window.removeEventListener('touchstart', markUserActive)
      window.removeEventListener('mousemove', markUserActive)
      window.removeEventListener('focus', markUserActive)
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [])

  useEffect(() => {
    setNowMs(Date.now())
    const timer = window.setInterval(() => {
      setNowMs(Date.now())
    }, 60000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    const restored = parseHashSession()
    if (!restored.isRoomPath) {
      window.location.replace(buildLandingPath(basePath, restored.lang))
      return
    }
    setLang(restored.lang)
    void applyCryptoPassword(restored.cryptoKey, { setDraft: true, suppressUnsupportedToast: true })

    const preferredNickname = getPreferredNickname()
    if (restored.valid) {
      setChannelInput(restored.channel)
      setNicknameInput(preferredNickname)
      connect({ channel: restored.channel, nickname: preferredNickname })
      return
    }

    setChannelInput(randomChannelCode())
    setNicknameInput(preferredNickname)
    setLoginNotice({ text: tr('channelCodeInvalid'), isError: true })
  }, [])

  useEffect(() => {
    const syncFromHash = () => {
      const restored = parseHashSession()
      void applyCryptoPassword(restored.cryptoKey, { setDraft: true, suppressUnsupportedToast: true })
    }

    window.addEventListener('hashchange', syncFromHash)
    return () => window.removeEventListener('hashchange', syncFromHash)
  }, [])

  useEffect(() => {
    return () => {
      stopReconnectTimer()
      stopHeartbeatTimer()
      manualDisconnectRef.current = true
      closeSocket()
    }
  }, [])

  return {
    screen,
    joining,
    channelInput,
    setChannelInput,
    nicknameInput,
    setNicknameInput,
    loginNotice,
    session,
    connected,
    reconnecting,
    reconnectAttempt,
    members,
    clientCount,
    messages,
    nowMs,
    textInput,
    setTextInput,
    textUnitCount,
    textLimit,
    textCounterMode,
    overTextLimit,
    canSend,
    cryptoEnabled,
    dragActive,
    inviteLink,
    roomJoinCode,
    lang,
    setLang,
    renameOpen,
    setRenameOpen,
    renameDraft,
    setRenameDraft,
    renameNotice,
    setRenameNotice,
    cryptoModalOpen,
    setCryptoModalOpen,
    cryptoDraftEnabled,
    setCryptoDraftEnabled,
    cryptoDraftPassword,
    setCryptoDraftPassword,
    cryptoNotice,
    setCryptoNotice,
    openCryptoModal,
    connect,
    retryJoin,
    leaveRoom,
    rememberLastModifiedNickname,
    getPreferredNickname,
    resolveName,
    copyText,
    copyRoomCode,
    copyInviteLink,
    openRename,
    confirmRename,
    sendText,
    pickFile,
    onFileInputChange,
    onDragEnter,
    onDragOver,
    onDragLeave,
    onDrop,
    decryptModalOpen,
    decryptPassword,
    setDecryptPassword,
    decryptNotice,
    openDecryptModal,
    closeDecryptModal,
    confirmDecryptSingle,
    confirmCrypto,
    generateCryptoPassword,
    copyCryptoPassword,
    canRetryJoin: isValidChannelCode(channelInput)
  }
}
