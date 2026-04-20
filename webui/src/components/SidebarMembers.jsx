import { useEffect, useState } from 'react'
import { MOBILE_LAYOUT_QUERY } from '../constants'
import { formatStayDuration } from '../utils/time'
import { t } from '../i18n'
import { EditIcon, LeaveIcon } from './Icons'

export default function SidebarMembers({
  roomCode,
  members,
  clientCount,
  selfClientId,
  reconnecting,
  reconnectAttempt,
  onCopyRoomCode,
  onLeave,
  onEditSelf,
  nowMs,
  lang
}) {
  const count = members.length > 0 ? members.length : clientCount
  const reconnectLabel = reconnecting
    ? `${t(lang, 'reconnectingShort')}${reconnectAttempt > 0 ? ` #${reconnectAttempt}` : ''}`
    : ''
  const [isMobile, setIsMobile] = useState(false)
  const [membersExpanded, setMembersExpanded] = useState(true)

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined
    }

    const mediaQuery = window.matchMedia(MOBILE_LAYOUT_QUERY)
    const applyLayout = (matches) => {
      setIsMobile(matches)
      setMembersExpanded(!matches)
    }
    const onChange = (event) => applyLayout(event.matches)

    applyLayout(mediaQuery.matches)

    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', onChange)
      return () => mediaQuery.removeEventListener('change', onChange)
    }

    mediaQuery.addListener(onChange)
    return () => mediaQuery.removeListener(onChange)
  }, [])

  const showMembers = !isMobile || membersExpanded

  return (
    <aside className="flex min-h-0 flex-col rounded-[14px] border border-[var(--border)] bg-[var(--panel)] p-4 shadow-[0_14px_34px_rgba(23,43,77,0.12)] max-lg:p-3 lg:min-h-[42vh]">
      <div className="flex items-center justify-between gap-3 pb-1">
        <div className="flex max-w-[210px] items-center gap-1 overflow-hidden text-base font-bold text-[var(--ink)]">
          <span>{t(lang, 'room')}</span>
          <button
            type="button"
            className="cursor-pointer border-0 bg-transparent p-0 font-inherit text-inherit hover:text-[var(--brand)]"
            onClick={onCopyRoomCode}
            title={t(lang, 'copyRoomCode')}
          >
            {roomCode || '----'}
          </button>
        </div>
        <button
          type="button"
          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[color-mix(in_srgb,var(--brand)_24%,var(--border))] bg-[color-mix(in_srgb,var(--brand)_10%,var(--surface-soft))] text-[var(--brand)] transition hover:-translate-y-0.5 hover:shadow-[0_8px_18px_rgba(31,95,255,0.22)]"
          title={t(lang, 'leaveRoom')}
          onClick={onLeave}
        >
          <LeaveIcon />
        </button>
      </div>

      {isMobile ? (
        <button
          type="button"
          className="flex cursor-pointer items-center justify-between gap-2 border-0 border-b border-[var(--border)] bg-transparent py-2 text-left text-[13px] text-[var(--muted)]"
          aria-expanded={membersExpanded}
          onClick={() => setMembersExpanded((prev) => !prev)}
        >
          <span>{t(lang, 'onlineMembers')}</span>
          <span className="inline-flex items-center gap-1.5">
            {reconnecting ? (
              <span
                className="inline-grid h-3.5 w-3.5 rounded-full border-2 border-[color-mix(in_srgb,var(--brand)_28%,transparent)] border-t-[var(--brand)] animate-[spin_0.85s_linear_infinite]"
                aria-label={reconnectLabel}
                title={reconnectLabel}
              />
            ) : null}
            <span>{count}</span>
            <svg
              className={`h-4 w-4 transition-transform ${membersExpanded ? 'rotate-180' : ''}`}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 9l6 6 6-6" />
            </svg>
          </span>
        </button>
      ) : (
        <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] py-2 text-[13px] text-[var(--muted)]">
          <span>{t(lang, 'onlineMembers')}</span>
          <span className="inline-flex items-center gap-1.5">
            {reconnecting ? (
              <span
                className="inline-grid h-3.5 w-3.5 rounded-full border-2 border-[color-mix(in_srgb,var(--brand)_28%,transparent)] border-t-[var(--brand)] animate-[spin_0.85s_linear_infinite]"
                aria-label={reconnectLabel}
                title={reconnectLabel}
              />
            ) : null}
            <span>{count}</span>
          </span>
        </div>
      )}

      <div className={showMembers ? 'grid min-h-0 flex-1 content-start gap-2 overflow-y-auto pt-2' : 'hidden'}>
        {members.length === 0 ? <div className="text-[13px] text-[var(--muted)]">{t(lang, 'noMembers')}</div> : null}
        {members.map((member) => {
          const isSelf = selfClientId && member.clientId === selfClientId
          return (
            <div className="flex items-baseline justify-between gap-1.5 text-[13px] text-[var(--ink)]" key={member.clientId}>
              <div className="inline-flex min-w-0 items-center gap-1">
                <span className={isSelf ? 'font-semibold text-[var(--brand)]' : ''}>
                  {member.nickname}
                  {isSelf ? t(lang, 'selfSuffix') : ''}
                </span>
                {isSelf ? (
                  <button
                    type="button"
                    className="inline-grid h-5 w-5 cursor-pointer place-items-center border-0 bg-transparent p-0 text-[var(--muted)] hover:text-[var(--ink)]"
                    title={t(lang, 'editNickname')}
                    onClick={onEditSelf}
                  >
                    <EditIcon />
                  </button>
                ) : null}
              </div>
              <span className="shrink-0 text-xs text-[var(--muted)]">{formatStayDuration(member.joinedAt, nowMs, lang)}</span>
            </div>
          )
        })}
      </div>
    </aside>
  )
}
