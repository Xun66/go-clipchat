import { resolveLang, t } from '../i18n'

export function formatMessageTime(value, lang = 'zh') {
  if (!value) {
    return '--:--:--'
  }
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return '--:--:--'
  }
  const locale = {
    zh: 'zh-CN',
    en: 'en-US',
    es: 'es-ES',
    fr: 'fr-FR',
    ja: 'ja-JP'
  }[resolveLang(lang)] || 'en-US'
  return date.toLocaleTimeString(locale, {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

export function formatStayDuration(joinedAt, nowMs, lang = 'zh') {
  const start = Date.parse(joinedAt || '')
  if (Number.isNaN(start)) {
    return ''
  }

  let minutes = Math.floor((nowMs - start) / 60000)
  if (minutes < 0) {
    minutes = 0
  }

  const days = Math.floor(minutes / (24 * 60))
  const hours = Math.floor((minutes % (24 * 60)) / 60)
  const mins = minutes % 60

  if (days > 0) {
    return t(lang, 'stayDaysHours', { d: days, h: hours })
  }
  if (hours > 0) {
    return t(lang, 'stayHoursMinutes', { h: hours, m: mins })
  }
  if (mins === 0) {
    return t(lang, 'stayJustNow')
  }
  return t(lang, 'stayMinutes', { m: mins })
}
