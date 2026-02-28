const PASSWORD_UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
const PASSWORD_LOWER = 'abcdefghijklmnopqrstuvwxyz'
const PASSWORD_DIGITS = '0123456789'
const PASSWORD_SPECIAL = '!@#$%^&*()-_=+[]{}<>?'
const PASSWORD_ALNUM = `${PASSWORD_UPPER}${PASSWORD_LOWER}${PASSWORD_DIGITS}`
const PASSWORD_MIN_LENGTH = 7
const PASSWORD_MAX_LENGTH = 9
const REQUIRED_CHARS_COUNT = 4

function randomChar(charset) {
  return charset[Math.floor(Math.random() * charset.length)]
}

function shuffleChars(chars) {
  const out = [...chars]
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    const tmp = out[i]
    out[i] = out[j]
    out[j] = tmp
  }
  return out.join('')
}

export function generateRandomPassword() {
  const totalLength = Math.floor(
    Math.random() * (PASSWORD_MAX_LENGTH - PASSWORD_MIN_LENGTH + 1)
  ) + PASSWORD_MIN_LENGTH
  const chars = [
    randomChar(PASSWORD_UPPER),
    randomChar(PASSWORD_LOWER),
    randomChar(PASSWORD_DIGITS),
    randomChar(PASSWORD_SPECIAL)
  ]
  for (let i = 0; i < totalLength - REQUIRED_CHARS_COUNT; i += 1) {
    chars.push(randomChar(PASSWORD_ALNUM))
  }
  return shuffleChars(chars)
}
