import { useEffect, useState } from 'react'
import { parseRoutePath } from '../utils/path'
import { resolveRuntimeBasePath } from '../utils/runtimeBase'

function resolveSSGRoute() {
  const base = resolveRuntimeBasePath('/en/')
  return parseRoutePath(`${base}en/`)
}

export default function useHydratedRoute() {
  const [route, setRoute] = useState(() => resolveSSGRoute())

  useEffect(() => {
    setRoute(parseRoutePath(window.location.pathname))
  }, [])

  return route
}
