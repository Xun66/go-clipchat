import { useCallback, useEffect, useRef, useState } from 'react'
import {
  AES_GCM_ALGORITHM,
  bytesToBase64,
  decryptBytes,
  deriveCryptoKey,
  isCryptoSupported
} from '../utils/crypto'

export default function useChatCrypto({
  tr,
  messages,
  setMessages,
  pushToast
}) {
  const messagesRef = useRef(messages)
  const cryptoKeyRef = useRef(null)
  const cryptoEnabledRef = useRef(false)
  const cryptoApplySeqRef = useRef(0)

  const [cryptoModalOpen, setCryptoModalOpen] = useState(false)
  const [cryptoEnabled, setCryptoEnabled] = useState(false)
  const [cryptoPassword, setCryptoPassword] = useState('')
  const [cryptoDraftEnabled, setCryptoDraftEnabled] = useState(false)
  const [cryptoDraftPassword, setCryptoDraftPassword] = useState('')
  const [cryptoNotice, setCryptoNotice] = useState('')

  useEffect(() => {
    messagesRef.current = messages
  }, [messages])

  useEffect(() => {
    cryptoEnabledRef.current = cryptoEnabled
  }, [cryptoEnabled])

  const translateServerError = useCallback((raw) => {
    const text = String(raw || '')
    if (text.includes('encrypted text exceeds')) return tr('textTooLongBytes')
    if (text.includes('encrypted text metadata does not match payload size')) return tr('textTooLongBytes')
    if (text.includes('encrypted file metadata does not match payload size')) return tr('serverFileSizeError')
    if (text.includes('file size must be smaller')) return tr('serverFileSizeError')
    return text || tr('serverError')
  }, [tr])

  const attemptDecryptMessage = useCallback(async (message, key, markFail) => {
    if (!message.encrypted) {
      return true
    }
    if (message.algorithm !== AES_GCM_ALGORITHM || !message.nonce || !message.cipherText) {
      if (markFail) {
        setMessages((prev) => prev.map((item) => (
          item.id === message.id ? { ...item, decryptState: 'failed' } : item
        )))
      }
      return false
    }

    try {
      const plainBytes = await decryptBytes(message.nonce, message.cipherText, key)
      const decryptedPatch = message.kind === 'text'
        ? { text: new TextDecoder().decode(plainBytes) }
        : { fileBase64: bytesToBase64(plainBytes), fileSize: plainBytes.length }

      setMessages((prev) => prev.map((item) => (
        item.id === message.id
          ? { ...item, ...decryptedPatch, decryptState: 'unlocked' }
          : item
      )))
      return true
    } catch {
      if (markFail) {
        setMessages((prev) => prev.map((item) => (
          item.id === message.id ? { ...item, decryptState: 'failed' } : item
        )))
      }
      return false
    }
  }, [setMessages])

  const retryDecryptLockedMessages = useCallback(async (key) => {
    const snapshot = messagesRef.current.filter((message) => (
      message.encrypted && message.decryptState !== 'unlocked'
    ))
    for (const message of snapshot) {
      const ok = await attemptDecryptMessage(message, key, false)
      if (!ok) {
        setMessages((prev) => prev.map((item) => (
          item.id === message.id ? { ...item, decryptState: 'failed' } : item
        )))
      }
    }
  }, [attemptDecryptMessage, setMessages])

  const disableCrypto = useCallback(({ keepDraftPassword = false } = {}) => {
    cryptoApplySeqRef.current += 1
    cryptoEnabledRef.current = false
    cryptoKeyRef.current = null
    setCryptoEnabled(false)
    setCryptoPassword('')
    setCryptoDraftEnabled(false)
    if (!keepDraftPassword) {
      setCryptoDraftPassword('')
    }
  }, [])

  const applyCryptoPassword = useCallback(async (rawPassword, options = {}) => {
    const {
      setDraft = true,
      keepDraftPasswordOnDisable = false,
      suppressUnsupportedToast = false
    } = options
    const password = String(rawPassword || '').trim()

    if (!password) {
      disableCrypto({ keepDraftPassword: keepDraftPasswordOnDisable })
      return true
    }
    if (!isCryptoSupported()) {
      disableCrypto({ keepDraftPassword: keepDraftPasswordOnDisable })
      if (!suppressUnsupportedToast) {
        pushToast(tr('cryptoUnsupported'), 'error')
      }
      return false
    }

    const seq = cryptoApplySeqRef.current + 1
    cryptoApplySeqRef.current = seq

    try {
      const key = await deriveCryptoKey(password)
      if (seq !== cryptoApplySeqRef.current) {
        return false
      }

      cryptoEnabledRef.current = true
      cryptoKeyRef.current = key
      setCryptoEnabled(true)
      setCryptoPassword(password)
      if (setDraft) {
        setCryptoDraftEnabled(true)
        setCryptoDraftPassword(password)
      }
      await retryDecryptLockedMessages(key)
      return true
    } catch {
      disableCrypto({ keepDraftPassword: keepDraftPasswordOnDisable })
      return false
    }
  }, [disableCrypto, pushToast, retryDecryptLockedMessages, tr])

  const openCryptoModal = useCallback(() => {
    setCryptoDraftEnabled(cryptoEnabled)
    setCryptoDraftPassword(cryptoPassword)
    setCryptoNotice('')
    setCryptoModalOpen(true)
  }, [cryptoEnabled, cryptoPassword])

  return {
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
  }
}
