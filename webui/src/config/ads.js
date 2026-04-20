function normalizeBool(raw) {
  return String(raw || '').trim().toLowerCase() === 'true'
}

function normalizeValue(raw) {
  return String(raw || '').trim()
}

export const ADS_ENABLED = normalizeBool(import.meta.env.VITE_ENABLE_ADS)
export const GOOGLE_ADS_CLIENT = normalizeValue(import.meta.env.VITE_GOOGLE_ADS_CLIENT)
export const GOOGLE_ADS_LEFT_SLOT = normalizeValue(import.meta.env.VITE_GOOGLE_ADS_LEFT_SLOT)
export const GOOGLE_ADS_RIGHT_SLOT = normalizeValue(import.meta.env.VITE_GOOGLE_ADS_RIGHT_SLOT)

export const ADS_CONFIGURED = ADS_ENABLED
  && GOOGLE_ADS_CLIENT !== ''
  && GOOGLE_ADS_LEFT_SLOT !== ''
  && GOOGLE_ADS_RIGHT_SLOT !== ''

export const DEFAULT_SHELL_MAX_WIDTH = '1180px'
export const ADS_SHELL_MAX_WIDTH = '1600px'
