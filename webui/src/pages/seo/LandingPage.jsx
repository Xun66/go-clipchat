import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { PAGE_COPY, SEO_KEYWORDS } from '../../../seo/content.mjs'
import { getPageCopy, normalizeLang } from '../../seo/site'
import { t } from '../../i18n'
import {
  loadLastModifiedNickname,
  normalizeNickname,
  randomNickname,
  saveLastModifiedNickname
} from '../../utils/session'
import { DiceIcon } from '../../components/Icons'
import SeoHead from './SeoHead'
import SeoLayout from './SeoLayout'

const ROOM_REGEX = /^[A-Z0-9]{4}$/
const SUBMIT_SPINNER_DELAY_MS = 180
const ROOM_CODE_TYPEWRITER_DURATION_MS = 800

function randomRoomCode() {
  return String(Math.floor(Math.random() * 10000)).padStart(4, '0')
}

const FEATURE_ICONS = [
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" key="bolt">
    <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
  </svg>,
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" key="grid">
    <rect x="3" y="3" width="7" height="7" rx="1" />
    <rect x="14" y="3" width="7" height="7" rx="1" />
    <rect x="3" y="14" width="7" height="7" rx="1" />
    <rect x="14" y="14" width="7" height="7" rx="1" />
  </svg>,
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" key="shield">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    <path d="M9 12l2 2 4-4" />
  </svg>,
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" key="lock">
    <rect x="5" y="11" width="14" height="10" rx="2" />
    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    <circle cx="12" cy="16" r="1" fill="currentColor" stroke="none" />
  </svg>,
]

export default function LandingPage() {
  const params = useParams()
  const navigate = useNavigate()
  const lang = normalizeLang(params.lang)
  const copy = getPageCopy(lang)
  const [roomCode, setRoomCode] = useState('')
  const [pendingTypedRoomCode, setPendingTypedRoomCode] = useState('')
  const [nickname, setNickname] = useState('')
  const [notice, setNotice] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [showSubmittingSpinner, setShowSubmittingSpinner] = useState(false)
  const submitSpinnerTimerRef = useRef(null)
  const roomCodeTypeTimersRef = useRef([])

  function clearSubmitSpinnerTimer() {
    if (submitSpinnerTimerRef.current !== null) {
      window.clearTimeout(submitSpinnerTimerRef.current)
      submitSpinnerTimerRef.current = null
    }
  }

  function stopSubmitting() {
    clearSubmitSpinnerTimer()
    setSubmitting(false)
    setShowSubmittingSpinner(false)
  }

  function clearRoomCodeTypeTimers() {
    roomCodeTypeTimersRef.current.forEach((timerId) => {
      window.clearTimeout(timerId)
    })
    roomCodeTypeTimersRef.current = []
  }

  function fillRoomCodeWithTypewriter(nextRoomCode) {
    clearRoomCodeTypeTimers()
    const normalized = String(nextRoomCode || '')
      .toUpperCase()
      .replace(/[^0-9A-Z]/g, '')
      .slice(0, 4)

    if (!normalized) {
      setRoomCode('')
      setPendingTypedRoomCode('')
      return
    }

    setPendingTypedRoomCode(normalized)
    setRoomCode('')
    const chars = Array.from(normalized)
    const stepDelay = ROOM_CODE_TYPEWRITER_DURATION_MS / chars.length

    chars.forEach((_, index) => {
      const timerId = window.setTimeout(() => {
        setRoomCode(chars.slice(0, index + 1).join(''))
        if (index === chars.length - 1) {
          setPendingTypedRoomCode('')
        }
      }, Math.round(stepDelay * (index + 1)))
      roomCodeTypeTimersRef.current.push(timerId)
    })
  }

  useEffect(() => {
    fillRoomCodeWithTypewriter(randomRoomCode())
    setNickname((prev) => prev || loadLastModifiedNickname() || randomNickname())
  }, [])

  useEffect(() => {
    if (params.lang && params.lang !== lang) {
      navigate(`/${lang}/`, { replace: true })
    }
  }, [lang, navigate, params.lang])

  useEffect(() => () => {
    clearSubmitSpinnerTimer()
    clearRoomCodeTypeTimers()
  }, [])

  const faqSchema = useMemo(() => ({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    inLanguage: copy.locale,
    mainEntity: copy.landing.faq.map(([question, answer]) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: answer
      }
    }))
  }), [copy])
  const badgeTitles = copy.landing.badges || copy.landing.features.slice(0, 3).map(([title]) => title)

  function onSubmit(event) {
    event.preventDefault()
    const normalizedVisibleRoom = String(roomCode || '').toUpperCase().replace(/[^0-9A-Z]/g, '').slice(0, 4)
    const normalizedRoom = ROOM_REGEX.test(normalizedVisibleRoom) ? normalizedVisibleRoom : pendingTypedRoomCode
    const normalizedNickname = normalizeNickname(nickname)

    if (!ROOM_REGEX.test(normalizedRoom)) {
      stopSubmitting()
      setNotice(copy.landing.form.noticeInvalid)
      return
    }
    if (!normalizedNickname) {
      stopSubmitting()
      setNotice(copy.landing.form.noticeNickname)
      return
    }

    clearSubmitSpinnerTimer()
    setNotice('')
    saveLastModifiedNickname(normalizedNickname)
    setSubmitting(true)
    setShowSubmittingSpinner(false)
    submitSpinnerTimerRef.current = window.setTimeout(() => {
      setShowSubmittingSpinner(true)
      submitSpinnerTimerRef.current = null
    }, SUBMIT_SPINNER_DELAY_MS)
    navigate(`/${lang}/room/${normalizedRoom}`)
  }

  return (
    <>
      <SeoHead
        htmlLang={copy.locale}
        lang={lang}
        pageType="landing"
        title={copy.landing.title}
        description={copy.landing.description}
        keywords={SEO_KEYWORDS}
        faqSchema={faqSchema}
      />
      <SeoLayout lang={lang} pageType="landing">
        <div className="grid grid-cols-[1fr_360px] items-center gap-10 max-[860px]:grid-cols-1 max-[860px]:gap-5">
          <section className="grid gap-2.5">
            <div className="flex flex-wrap gap-[7px]">
              {badgeTitles.map((title) => (
                <span
                  key={title}
                  className="inline-flex items-center gap-[5px] whitespace-nowrap rounded-full border border-[color-mix(in_srgb,var(--brand)_22%,var(--border))] bg-[color-mix(in_srgb,var(--brand)_9%,var(--surface-soft))] px-[11px] py-1 text-[11.5px] font-semibold tracking-[0.01em] text-[var(--brand)] dark:bg-[color-mix(in_srgb,var(--brand)_16%,var(--surface-soft))]"
                >
                  <svg viewBox="0 0 24 24" width="8" height="8" fill="currentColor" aria-hidden="true">
                    <circle cx="12" cy="12" r="6" />
                  </svg>
                  {title}
                </span>
              ))}
            </div>
            <h1 className="m-0 bg-[linear-gradient(130deg,var(--ink)_25%,var(--brand)_100%)] bg-clip-text text-[clamp(32px,4vw,54px)] leading-[1.05] tracking-[-0.01em] text-transparent max-md:text-[clamp(28px,9.2vw,42px)]">
              {copy.landing.h1}
            </h1>
            <p className="m-0 max-w-[78ch] leading-[1.62] text-[var(--muted)]">{copy.landing.intro}</p>
          </section>

          <section
            className="w-full max-w-[520px] rounded-[14px] border border-[var(--border)] bg-[color-mix(in_srgb,var(--panel)_94%,#eaf1ff_6%)] p-[22px] shadow-[0_14px_34px_rgba(23,43,77,0.1)] max-[860px]:max-w-full max-md:p-[18px]"
            aria-label={t(lang, 'joinRoomAria')}
          >
            <form onSubmit={onSubmit} noValidate className="grid gap-3">
              <label className="grid gap-[5px]">
                <span className="text-[11.5px] font-medium tracking-[0.01em] text-[var(--muted)]">
                  {copy.landing.form.roomLabel}
                </span>
                <div className="relative rounded-[11px] border border-[color-mix(in_srgb,var(--brand)_20%,var(--border))] bg-[var(--panel)] transition-[border-color,box-shadow] duration-150 focus-within:border-[color-mix(in_srgb,var(--brand)_58%,var(--border))] focus-within:shadow-[0_0_0_3px_color-mix(in_srgb,var(--brand)_17%,transparent)]">
                  <input
                    name="room"
                    maxLength={4}
                    autoComplete="off"
                    className="w-full min-h-14 border-0 bg-transparent pl-[calc(10px+0.28em)] pr-[42px] text-center text-2xl font-bold tracking-[0.28em] [font-variant-numeric:tabular-nums] outline-none"
                    value={roomCode}
                    onChange={(event) => {
                      clearRoomCodeTypeTimers()
                      setPendingTypedRoomCode('')
                      setRoomCode(event.target.value)
                    }}
                  />
                  <button
                    type="button"
                    className="absolute right-1.5 top-1/2 inline-flex h-[34px] w-[34px] -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent p-0 text-[var(--muted)] transition-[color,background-color,transform] duration-150 hover:-translate-y-[53%] hover:bg-[color-mix(in_srgb,var(--brand)_12%,transparent)] hover:text-[var(--brand)] focus-visible:rounded-md focus-visible:shadow-[0_0_0_3px_rgba(31,95,255,0.14)]"
                    aria-label={t(lang, 'generateRoomCodeAria')}
                    onClick={() => {
                      clearRoomCodeTypeTimers()
                      setPendingTypedRoomCode('')
                      setRoomCode(randomRoomCode())
                      setNotice('')
                    }}
                  >
                    <DiceIcon className="h-4 w-4" />
                  </button>
                </div>
              </label>
              <label className="grid gap-[5px]">
                <span className="text-[11.5px] font-medium tracking-[0.01em] text-[var(--muted)]">
                  {copy.landing.form.nicknameLabel}
                </span>
                <div className="relative rounded-[11px] border border-[color-mix(in_srgb,var(--brand)_20%,var(--border))] bg-[var(--panel)] transition-[border-color,box-shadow] duration-150 focus-within:border-[color-mix(in_srgb,var(--brand)_58%,var(--border))] focus-within:shadow-[0_0_0_3px_color-mix(in_srgb,var(--brand)_17%,transparent)]">
                  <input
                    name="nickname"
                    maxLength={24}
                    autoComplete="nickname"
                    className="w-full min-h-14 border-0 bg-transparent px-3 pr-[42px] text-center text-2xl font-bold outline-none"
                    value={nickname}
                    onChange={(event) => setNickname(event.target.value)}
                  />
                  <button
                    type="button"
                    className="absolute right-1.5 top-1/2 inline-flex h-[34px] w-[34px] -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent p-0 text-[var(--muted)] transition-[color,background-color,transform] duration-150 hover:-translate-y-[53%] hover:bg-[color-mix(in_srgb,var(--brand)_12%,transparent)] hover:text-[var(--brand)] focus-visible:rounded-md focus-visible:shadow-[0_0_0_3px_rgba(31,95,255,0.14)]"
                    aria-label={t(lang, 'generateNicknameAria')}
                    onClick={() => {
                      setNickname(randomNickname())
                      setNotice('')
                    }}
                  >
                    <DiceIcon className="h-4 w-4" />
                  </button>
                </div>
              </label>
              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-[11px] border border-[var(--brand)] bg-[var(--brand)] px-4 py-[11px] text-[15px] font-semibold text-white transition-[transform,box-shadow] duration-150 hover:-translate-y-px hover:shadow-[0_6px_22px_color-mix(in_srgb,var(--brand)_38%,transparent)] disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none dark:text-[#081529]"
                aria-label={t(lang, 'joinRoomAria')}
              >
                <span className="inline-flex min-h-[18px] items-center justify-center gap-2">
                  {showSubmittingSpinner ? (
                    <span
                      className="h-[14px] w-[14px] animate-[spin_0.75s_linear_infinite] rounded-full border-2 border-white/60 border-t-white dark:border-[#081529]/30 dark:border-t-[#081529]"
                      aria-hidden="true"
                    />
                  ) : (
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M5 12h14" />
                      <path d="M13 6l6 6-6 6" />
                    </svg>
                  )}
                  <span>{copy.landing.form.join}</span>
                </span>
              </button>
              <p className="m-0 min-h-0 text-xs text-[var(--danger)]">{notice}</p>
            </form>
          </section>
        </div>

        <section className="grid grid-cols-2 gap-3 max-[960px]:grid-cols-1">
          {copy.landing.features.map(([title, text], index) => (
            <article
              key={title}
              className="flex items-start gap-2.5 rounded-[12px] border border-[color-mix(in_srgb,var(--border)_80%,#b8ccf8_20%)] bg-[color-mix(in_srgb,var(--panel)_84%,#e8f1ff_16%)] px-4 py-[18px]"
            >
              <div
                className="grid h-10 w-10 shrink-0 place-items-center rounded-[10px] border border-[color-mix(in_srgb,var(--brand)_20%,var(--border))] bg-[color-mix(in_srgb,var(--brand)_11%,var(--surface-soft))] text-[var(--brand)] [&_svg]:h-[18px] [&_svg]:w-[18px]"
                aria-hidden="true"
              >
                {FEATURE_ICONS[index % FEATURE_ICONS.length]}
              </div>
              <div className="grid min-w-0 gap-1">
                <h2 className="m-0 text-[15px] leading-[1.2] font-semibold tracking-[0.01em]">{title}</h2>
                <p className="m-0 text-[13px] leading-[1.55] text-[var(--muted)]">{text}</p>
              </div>
            </article>
          ))}
        </section>

        <section className="grid gap-3">
          <h2 className="m-0 text-[clamp(20px,2.4vw,28px)] leading-[1.2]">{copy.landing.faqHeading || 'FAQ'}</h2>
          <div className="grid gap-2">
            {copy.landing.faq.map(([question, answer]) => (
              <details
                key={question}
                className="group rounded-[11px] border border-[var(--border)] bg-[color-mix(in_srgb,var(--panel)_90%,#edf3ff_10%)] px-3 py-[11px]"
              >
                <summary className="flex list-none cursor-pointer select-none items-center justify-between gap-3 font-semibold [&::-webkit-details-marker]:hidden">
                  <span>{question}</span>
                  <span
                    className="grid h-5 w-5 shrink-0 place-items-center text-[var(--muted)] transition-transform duration-200 group-open:rotate-180"
                    aria-hidden="true"
                  >
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M6 9l6 6 6-6" />
                    </svg>
                  </span>
                </summary>
                <p className="mb-0 mt-2 text-[var(--muted)]">{answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="rounded-[14px] border border-[color-mix(in_srgb,var(--brand)_18%,var(--border))] bg-[color-mix(in_srgb,var(--brand)_5%,var(--surface-soft))] px-[22px] py-5">
          <div className="flex items-start gap-4">
            <div
              className="mt-0.5 grid h-[38px] w-[38px] shrink-0 place-items-center rounded-[10px] border border-[color-mix(in_srgb,var(--brand)_20%,var(--border))] bg-[color-mix(in_srgb,var(--brand)_11%,var(--surface-soft))] text-[var(--brand)] [&_svg]:h-[18px] [&_svg]:w-[18px]"
              aria-hidden="true"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <path d="M12 16v-4" />
                <path d="M12 8h.01" />
              </svg>
            </div>
            <div>
              <h2 className="m-0 mb-2 text-[clamp(17px,1.9vw,22px)] leading-[1.25]">
                {copy.landing.guideHeading || 'How to use'}
              </h2>
              <p className="m-0 max-w-[78ch] text-[clamp(14px,1.45vw,16px)] leading-[1.6] text-[var(--muted)]">
                {copy.landing.guide}
              </p>
            </div>
          </div>
        </section>
      </SeoLayout>
    </>
  )
}

export function getStaticPaths() {
  return Object.keys(PAGE_COPY)
}

export const entry = 'src/pages/seo/LandingPage.jsx'
export const Component = LandingPage
