import { useEffect, useRef, useState } from 'react'
import QRCode from 'qrcode'
import { formatMessageTime } from '../utils/time'
import { toDataURL } from '../utils/file'
import { t } from '../i18n'
import { CopyIcon, DownloadIcon, FileIcon } from './Icons'

const LONG_PREVIEW_CHARS = 160
const LONG_PREVIEW_LINES = 4

function resolveSystemText(message, roomCode, lang) {
  switch (message.systemEvent) {
    case 'self_join':
      return t(lang, 'enteredRoom', { roomCode })
    case 'online_count':
      return t(lang, 'onlineCount', { count: message.clientCount || 0 })
    case 'join':
      return t(lang, 'joinedChannel', { name: message.nickname || '-' })
    case 'leave':
      return t(lang, 'leftChannel', { name: message.nickname || '-' })
    case 'rename':
      return `${message.text || ''}`
    default:
      return message.text || ''
  }
}

export default function MessageTimeline({
  messages,
  roomCode,
  resolveName,
  inviteLink,
  onCopyInviteLink,
  onCopyText,
  onOpenDecrypt,
  lang
}) {
  const [inviteQRCodeDataURL, setInviteQRCodeDataURL] = useState('')
  const [inviteQRCodeOpen, setInviteQRCodeOpen] = useState(false)
  const [expandedMessageIds, setExpandedMessageIds] = useState(() => new Set())
  const inviteLinkRef = useRef(null)

  useEffect(() => {
    let cancelled = false

    if (!inviteLink) {
      setInviteQRCodeDataURL('')
      setInviteQRCodeOpen(false)
      return () => {
        cancelled = true
      }
    }

    QRCode.toDataURL(inviteLink, {
      width: 160,
      margin: 1,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#111111',
        light: '#FFFFFF'
      }
    }).then((url) => {
      if (!cancelled) {
        setInviteQRCodeDataURL(url)
      }
    }).catch(() => {
      if (!cancelled) {
        setInviteQRCodeDataURL('')
      }
    })

    return () => {
      cancelled = true
    }
  }, [inviteLink])

  useEffect(() => {
    if (!inviteQRCodeOpen) {
      return undefined
    }

    const closeInviteQRCode = (event) => {
      if (inviteLinkRef.current?.contains(event.target)) {
        return
      }
      setInviteQRCodeOpen(false)
    }

    window.addEventListener('mousedown', closeInviteQRCode)
    window.addEventListener('touchstart', closeInviteQRCode)
    return () => {
      window.removeEventListener('mousedown', closeInviteQRCode)
      window.removeEventListener('touchstart', closeInviteQRCode)
    }
  }, [inviteQRCodeOpen])

  function toggleMessageExpanded(messageId) {
    setExpandedMessageIds((prev) => {
      const next = new Set(prev)
      if (next.has(messageId)) {
        next.delete(messageId)
      } else {
        next.add(messageId)
      }
      return next
    })
  }

  return (
    <div className="flex min-h-0 min-w-0 flex-col gap-2 overflow-y-auto p-4 max-md:p-3">
      {messages.map((message) => {
        if (message.kind === 'system') {
          const text = resolveSystemText(message, roomCode, lang)
          return (
            <div
              key={message.id}
              className={message.isError
                ? 'self-center text-center text-[11px] leading-[1.25] text-[var(--danger)]'
                : 'self-center text-center text-[11px] leading-[1.25] text-[var(--muted)]'}
            >
              <span>{text}</span>
              {message.systemEvent === 'self_join' ? (
                <span className="group relative ml-2 inline-flex items-center" ref={inviteLinkRef}>
                  <button
                    type="button"
                    className="cursor-pointer border-0 bg-transparent p-0 font-semibold text-[var(--brand)] underline"
                    aria-expanded={inviteQRCodeOpen}
                    onClick={() => {
                      onCopyInviteLink()
                      setInviteQRCodeOpen((prev) => !prev)
                    }}
                  >
                    {t(lang, 'copyInviteLink')}
                  </button>
                  {inviteQRCodeDataURL ? (
                    <span
                      className={`pointer-events-none absolute left-1/2 top-[calc(100%+10px)] z-[80] h-44 w-44 -translate-x-1/2 rounded-[10px] border border-[var(--border)] bg-[var(--panel)] p-2 shadow-[0_12px_24px_rgba(17,24,39,0.18)] transition-opacity ${inviteQRCodeOpen ? 'visible opacity-100' : 'invisible opacity-0 group-hover:visible group-hover:opacity-100'}`}
                      role="tooltip"
                      aria-hidden={!inviteQRCodeOpen}
                    >
                      <img
                        className="h-full w-full rounded-md"
                        src={inviteQRCodeDataURL}
                        alt=""
                      />
                    </span>
                  ) : null}
                </span>
              ) : null}
            </div>
          )
        }

        const senderName = resolveName(message)
        const canCopyText = message.kind === 'text' && (!message.encrypted || message.decryptState === 'unlocked')
        const copyText = message.kind === 'text' ? String(message.text || '') : ''
        const isExpanded = expandedMessageIds.has(message.id)

        return (
          <div key={message.id} className="flex max-w-full items-start gap-2">
            <article className="w-fit max-w-[min(86ch,calc(100%-40px))] rounded-[10px] border border-[var(--border)] bg-[var(--message)] px-2.5 py-2">
              <div className="mb-1 flex items-center justify-between gap-2 text-[11px] text-[var(--muted)]">
                <span>{senderName} · {formatMessageTime(message.sentAt, lang)}</span>
                {message.encrypted ? (
                  <DecryptStatusBadge
                    state={message.decryptState}
                    lang={lang}
                    onOpen={() => onOpenDecrypt(message.id)}
                  />
                ) : null}
              </div>

              {message.kind === 'text' ? (
                <TextMessageBody
                  message={message}
                  lang={lang}
                  expanded={isExpanded}
                  onToggleExpanded={() => toggleMessageExpanded(message.id)}
                />
              ) : null}

              {message.kind === 'file' ? (
                <FileMessageBody message={message} lang={lang} />
              ) : null}
            </article>
            {canCopyText ? (
              <button
                type="button"
                className="mt-[29px] inline-grid h-7 w-7 shrink-0 cursor-pointer place-items-center rounded-[8px] border border-[#c7d4ea] bg-[var(--panel)] text-[var(--muted)] transition-colors hover:text-[var(--brand)]"
                aria-label={t(lang, 'copyFullText')}
                title={t(lang, 'copyFullText')}
                onClick={() => onCopyText(copyText)}
              >
                <CopyIcon />
              </button>
            ) : null}
          </div>
        )
      })}
    </div>
  )
}

function DecryptStatusBadge({ state, lang, onOpen }) {
  const status = state === 'unlocked' ? 'unlocked' : (state === 'failed' ? 'failed' : 'locked')
  const labelKey = status === 'unlocked' ? 'chipUnlocked' : (status === 'failed' ? 'chipFailed' : 'chipLocked')
  const className = status === 'unlocked'
    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
    : (status === 'failed' ? 'border-rose-200 bg-rose-50 text-rose-700' : 'border-amber-200 bg-amber-50 text-amber-700')
  const interactive = status !== 'unlocked'

  return (
    <button
      type="button"
      className={`inline-flex items-center rounded-full border px-1.5 py-0.5 text-[10px] font-semibold leading-none ${className} ${interactive ? 'cursor-pointer' : 'cursor-default'}`}
      onClick={interactive ? onOpen : undefined}
      disabled={!interactive}
      title={interactive ? t(lang, 'decryptConfirmBtn') : undefined}
    >
      {t(lang, labelKey)}
    </button>
  )
}

function TextMessageBody({ message, lang, expanded, onToggleExpanded }) {
  if (message.encrypted && message.decryptState !== 'unlocked') {
    return <p className="m-0 whitespace-pre-wrap break-words text-[13px] leading-[1.42] text-[var(--muted)]">{t(lang, 'encryptedHiddenText')}</p>
  }

  const fullText = String(message.text || '').replace(/\r\n/g, '\n')
  const previewLines = fullText.split('\n')
  const exceedsLineLimit = previewLines.length > LONG_PREVIEW_LINES
  const lineCroppedText = exceedsLineLimit
    ? previewLines.slice(0, LONG_PREVIEW_LINES).join('\n')
    : fullText
  const lineCroppedChars = Array.from(lineCroppedText)
  const exceedsCharLimit = lineCroppedChars.length > LONG_PREVIEW_CHARS
  const isLong = exceedsLineLimit || exceedsCharLimit
  const collapsedText = exceedsCharLimit
    ? `${lineCroppedChars.slice(0, LONG_PREVIEW_CHARS).join('')}...`
    : `${lineCroppedText}...`
  const displayText = !expanded && isLong ? collapsedText : fullText

  return (
    <p className="m-0 min-w-0 whitespace-pre-wrap break-words text-[13px] leading-[1.42]">
      {displayText}
      {isLong ? (
        <>
          {' '}
          <button
            type="button"
            className="cursor-pointer border-0 bg-transparent p-0 text-[13px] font-medium text-[var(--brand)] underline underline-offset-2"
            onClick={onToggleExpanded}
          >
            {expanded ? t(lang, 'collapseMessage') : t(lang, 'expandMessage')}
          </button>
        </>
      ) : null}
    </p>
  )
}

function FileMessageBody({ message, lang }) {
  if (message.encrypted && message.decryptState !== 'unlocked') {
    return <p className="m-0 whitespace-pre-wrap break-words text-[13px] leading-[1.42] text-[var(--muted)]">{t(lang, 'encryptedHiddenFile')}</p>
  }

  const sizeText = `${(Number(message.fileSize || 0) / 1024).toFixed(1)} KB`

  return (
    <div className="flex items-center justify-between gap-2 rounded-[9px] border border-[#c7d4ea] bg-[var(--panel)] p-2">
      <div className="flex min-w-0 items-center gap-2">
        <FileIcon className="h-4 w-4 fill-none stroke-current [stroke-width:1.8] [stroke-linecap:round] [stroke-linejoin:round]" />
        <div className="grid min-w-0 gap-0.5">
          <span className="overflow-hidden text-ellipsis whitespace-nowrap text-[13px]">
            {message.fileName || t(lang, 'defaultFileName')}
          </span>
          <span className="text-xs text-[var(--muted)]">{sizeText}</span>
        </div>
      </div>
      {message.fileBase64 ? (
        <a
          className="inline-grid h-[30px] w-[30px] place-items-center rounded-lg border border-[#c7d4ea] bg-[var(--panel)] text-[var(--muted)] hover:text-[var(--brand)]"
          href={toDataURL(message.fileBase64, message.mimeType)}
          download={message.fileName || t(lang, 'defaultFileName')}
        >
          <DownloadIcon />
        </a>
      ) : null}
    </div>
  )
}
