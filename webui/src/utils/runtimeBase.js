import { parseRoutePath } from './path'

export function resolveRuntimeBasePath(pathname) {
  const targetPath = String(pathname || '').trim()
  if (targetPath) {
    return parseRoutePath(targetPath).basePath
  }

  if (typeof window !== 'undefined') {
    return parseRoutePath(window.location.pathname).basePath
  }

  return '/'
}

export function toRouterBasename(basePath) {
  const value = String(basePath || '/')
  if (value === '/') {
    return '/'
  }
  return value.endsWith('/') ? value.slice(0, -1) : value
}

export function resolveRuntimeBasename(pathname) {
  return toRouterBasename(resolveRuntimeBasePath(pathname))
}
