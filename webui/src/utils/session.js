import {
  CHANNEL_CODE_LENGTH,
  CHANNEL_CODE_REGEX,
  MAX_NICKNAME_CHARS,
  RANDOM_NAMES
} from '../constants'
import { buildLandingPath, buildRoomPath, parseRoutePath } from './path'

const LAST_NICKNAME_STORAGE_KEY = 'gochat:last-modified-nickname'
const CRYPTO_HASH_KEY = 'k'

function normalizeCryptoKey(raw) {
  return String(raw || '').trim()
}

function parseCryptoKeyFromHash(hashValue) {
  const rawHash = String(hashValue || '').replace(/^#/, '')
  if (!rawHash) {
    return ''
  }

  try {
    const params = new URLSearchParams(rawHash)
    return normalizeCryptoKey(params.get(CRYPTO_HASH_KEY) || '')
  } catch {
    return ''
  }
}

function buildCryptoHash(cryptoKey) {
  const normalized = normalizeCryptoKey(cryptoKey)
  if (!normalized) {
    return ''
  }
  const params = new URLSearchParams()
  params.set(CRYPTO_HASH_KEY, normalized)
  return `#${params.toString()}`
}

export function normalizeChannelCode(raw) {
  return String(raw || '')
    .toUpperCase()
    .replace(/[^0-9A-Z]/g, '')
    .slice(0, CHANNEL_CODE_LENGTH)
}

export function isValidChannelCode(value) {
  return CHANNEL_CODE_REGEX.test(value)
}

export function normalizeNickname(raw) {
  return Array.from(String(raw || '').trim()).slice(0, MAX_NICKNAME_CHARS).join('')
}

export function randomChannelCode() {
  const chars = '0123456789'
  let out = ''
  for (let i = 0; i < CHANNEL_CODE_LENGTH; i += 1) {
    out += chars[Math.floor(Math.random() * chars.length)]
  }
  return out
}

export function randomNickname() {
  const base = RANDOM_NAMES[Math.floor(Math.random() * RANDOM_NAMES.length)]
  return `${base}${Math.floor(Math.random() * 90) + 10}`
}

export function loadLastModifiedNickname() {
  try {
    return normalizeNickname(window.localStorage.getItem(LAST_NICKNAME_STORAGE_KEY) || '')
  } catch {
    return ''
  }
}

export function saveLastModifiedNickname(raw) {
  const nickname = normalizeNickname(raw)
  if (!nickname) {
    return
  }
  try {
    window.localStorage.setItem(LAST_NICKNAME_STORAGE_KEY, nickname)
  } catch {
    // ignore storage errors
  }
}

export function parseHashSession() {
  const route = parseRoutePath(window.location.pathname)
  const channel = normalizeChannelCode(route.roomCode || '')
  const cryptoKey = parseCryptoKeyFromHash(window.location.hash)
  return {
    channel,
    valid: isValidChannelCode(channel),
    lang: route.lang,
    basePath: route.basePath,
    isRoomPath: route.isRoomPath,
    cryptoKey,
    cryptoEnabled: cryptoKey !== ''
  }
}

export function updateHashSession(channel, options = {}) {
  if (!isValidChannelCode(channel)) {
    return
  }
  const route = parseRoutePath(window.location.pathname)
  const lang = options.lang || route.lang
  const basePath = options.basePath || route.basePath
  const hasCryptoOption = Object.prototype.hasOwnProperty.call(options, 'cryptoKey')
  const nextHash = hasCryptoOption ? buildCryptoHash(options.cryptoKey) : window.location.hash
  const nextPath = buildRoomPath(basePath, lang, channel)
  const nextURL = `${nextPath}${window.location.search}${nextHash}`
  const currentURL = `${window.location.pathname}${window.location.search}${window.location.hash}`
  if (currentURL !== nextURL) {
    window.history.replaceState(null, '', nextURL)
  }
}

export function clearHashSession(options = {}) {
  const route = parseRoutePath(window.location.pathname)
  const lang = options.lang || route.lang
  const basePath = options.basePath || route.basePath
  const nextPath = buildLandingPath(basePath, lang)
  window.history.replaceState(null, '', `${nextPath}${window.location.search}`)
}

export function buildInviteLink(channel, options = {}) {
  if (!isValidChannelCode(channel)) {
    return ''
  }

  if (typeof window === 'undefined') {
    return ''
  }

  const route = parseRoutePath(window.location.pathname)
  const lang = options.lang || route.lang
  const basePath = options.basePath || route.basePath
  const hash = buildCryptoHash(options.cryptoKey)
  return `${window.location.origin}${buildRoomPath(basePath, lang, channel)}${hash}`
}
