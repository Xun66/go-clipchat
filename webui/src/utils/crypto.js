const AES_GCM_NAME = 'AES-GCM'
export const AES_GCM_ALGORITHM = 'AES-256-GCM'
const AES_GCM_NONCE_BYTES = 12
const AES_GCM_TAG_BYTES = 16

function getCrypto() {
  if (typeof window === 'undefined') {
    return null
  }
  return window.crypto || null
}

export function isCryptoSupported() {
  const crypto = getCrypto()
  return Boolean(crypto && crypto.subtle && crypto.getRandomValues)
}

export function textByteCount(text) {
  return new TextEncoder().encode(String(text || '')).length
}

export function bytesToBase64(bytes) {
  let binary = ''
  const chunk = 0x8000
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk))
  }
  return btoa(binary)
}

export function base64ToBytes(base64) {
  const normalized = String(base64 || '').replace(/\s+/g, '')
  const binary = atob(normalized)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes
}

export async function deriveCryptoKey(password) {
  const crypto = getCrypto()
  if (!crypto || !crypto.subtle) {
    throw new Error('crypto not supported')
  }
  const encoded = new TextEncoder().encode(String(password || ''))
  const digest = await crypto.subtle.digest('SHA-256', encoded)
  return crypto.subtle.importKey('raw', digest, { name: AES_GCM_NAME }, false, ['encrypt', 'decrypt'])
}

export async function encryptBytes(bytes, key) {
  const crypto = getCrypto()
  if (!crypto || !crypto.subtle) {
    throw new Error('crypto not supported')
  }
  const iv = crypto.getRandomValues(new Uint8Array(AES_GCM_NONCE_BYTES))
  const encrypted = await crypto.subtle.encrypt({ name: AES_GCM_NAME, iv }, key, bytes)
  return {
    nonce: bytesToBase64(iv),
    cipherText: bytesToBase64(new Uint8Array(encrypted))
  }
}

export async function encryptText(text, key) {
  return encryptBytes(new TextEncoder().encode(String(text || '')), key)
}

export async function decryptBytes(nonceBase64, cipherBase64, key) {
  const crypto = getCrypto()
  if (!crypto || !crypto.subtle) {
    throw new Error('crypto not supported')
  }
  const iv = base64ToBytes(nonceBase64)
  const cipher = base64ToBytes(cipherBase64)
  if (iv.length !== AES_GCM_NONCE_BYTES || cipher.length <= AES_GCM_TAG_BYTES) {
    throw new Error('invalid encrypted payload')
  }
  const plainBuffer = await crypto.subtle.decrypt({ name: AES_GCM_NAME, iv }, key, cipher)
  return new Uint8Array(plainBuffer)
}
