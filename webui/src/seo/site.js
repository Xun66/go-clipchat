import { LANGS, PAGE_COPY } from '../../seo/content.mjs'

const DEFAULT_SITE_ORIGIN = 'https://example.com'

function normalizeSiteOrigin(raw) {
  const value = String(raw || '').trim()
  if (!value) {
    return DEFAULT_SITE_ORIGIN
  }
  try {
    const parsed = new URL(value)
    return `${parsed.protocol}//${parsed.host}`
  } catch {
    return DEFAULT_SITE_ORIGIN
  }
}

function normalizeSiteBasePath(raw) {
  const value = String(raw || '').trim()
  if (!value || value === '/') {
    return '/'
  }
  const trimmed = value.replace(/^\/+|\/+$/g, '')
  if (!trimmed) {
    return '/'
  }
  return `/${trimmed}/`
}

export const SUPPORTED_LANGS = LANGS
export const DEFAULT_LANG = 'en'
export const SITE_BASE = normalizeSiteBasePath(import.meta.env.VITE_SITE_BASE_PATH)
export const SITE_HOST = normalizeSiteOrigin(import.meta.env.VITE_SITE_ORIGIN)

export function normalizeLang(raw) {
  const value = String(raw || '').toLowerCase()
  return SUPPORTED_LANGS.includes(value) ? value : DEFAULT_LANG
}

export function getPageCopy(lang) {
  const locale = normalizeLang(lang)
  return PAGE_COPY[locale] || PAGE_COPY[DEFAULT_LANG]
}

export function buildRoutePath(lang, pageType = 'landing') {
  const locale = normalizeLang(lang)
  if (pageType === 'landing') {
    return `/${locale}/`
  }
  return `/${locale}/${pageType}/`
}

export function buildCanonicalUrl(lang, pageType = 'landing') {
  const routePath = buildRoutePath(lang, pageType)
  if (SITE_BASE === '/') {
    return new URL(routePath, `${SITE_HOST}/`).toString()
  }
  return new URL(routePath.replace(/^\/+/, ''), `${SITE_HOST}${SITE_BASE}`).toString()
}

export function hreflangLinks(pageType = 'landing') {
  return SUPPORTED_LANGS.map((lang) => ({
    lang,
    href: buildCanonicalUrl(lang, pageType)
  }))
}
