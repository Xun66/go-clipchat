import { parseRoutePath } from './path'
import { resolveRuntimeBasePath } from './runtimeBase'

export function resolveInitialRoute() {
  if (typeof window !== 'undefined') {
    return parseRoutePath(window.location.pathname)
  }
  const base = resolveRuntimeBasePath('/en/')
  return parseRoutePath(`${base}en/`)
}
