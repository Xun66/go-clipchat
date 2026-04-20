export const SUPPORTED_LANGS = ['en', 'zh', 'es', 'fr', 'ja']
export const DEFAULT_LANG = 'en'

export function normalizeLang(raw) {
  const value = String(raw || '').toLowerCase()
  return SUPPORTED_LANGS.includes(value) ? value : DEFAULT_LANG
}

function trimSlashes(value) {
  return String(value || '').replace(/^\/+|\/+$/g, '')
}

export function normalizeBasePath(raw) {
  const value = trimSlashes(raw)
  if (!value) {
    return '/'
  }
  return `/${value}/`
}

export function joinBasePath(basePath, suffix) {
  const normalizedBase = normalizeBasePath(basePath)
  const normalizedSuffix = trimSlashes(suffix)
  if (!normalizedSuffix) {
    return normalizedBase
  }
  if (normalizedBase === '/') {
    return `/${normalizedSuffix}`
  }
  return `${normalizedBase}${normalizedSuffix}`
}

export function parseRoutePath(pathname) {
  const segments = String(pathname || '/')
    .split('/')
    .filter(Boolean)
  const langIndex = segments.findIndex((segment) => SUPPORTED_LANGS.includes(segment.toLowerCase()))
  if (langIndex === -1) {
    return {
      basePath: '/',
      lang: DEFAULT_LANG,
      isRoomPath: false,
      roomCode: ''
    }
  }

  const basePath = normalizeBasePath(segments.slice(0, langIndex).join('/'))
  const lang = normalizeLang(segments[langIndex])
  const isRoomPath = segments[langIndex + 1] === 'room'
  const roomCode = isRoomPath ? String(segments[langIndex + 2] || '') : ''
  return {
    basePath,
    lang,
    isRoomPath,
    roomCode
  }
}

export function buildLandingPath(basePath, lang) {
  return `${joinBasePath(basePath, normalizeLang(lang))}/`
}

export function buildRoomPath(basePath, lang, roomCode) {
  return joinBasePath(basePath, `${normalizeLang(lang)}/room/${String(roomCode || '')}`)
}
