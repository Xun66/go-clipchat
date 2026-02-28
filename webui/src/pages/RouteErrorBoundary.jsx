import { useMemo } from 'react'
import { isRouteErrorResponse, useLocation, useRouteError } from 'react-router-dom'
import { t } from '../i18n'
import { buildLandingPath, parseRoutePath } from '../utils/path'

export default function RouteErrorBoundary() {
  const error = useRouteError()
  const location = useLocation()
  const route = useMemo(() => {
    const parsed = parseRoutePath(location.pathname)
    return { basePath: parsed.basePath, lang: parsed.lang }
  }, [location.pathname])
  const homeHref = buildLandingPath(route.basePath, route.lang)

  let code = t(route.lang, 'routeErrorCode')
  let title = t(route.lang, 'routeErrorTitle')
  let description = t(route.lang, 'routeErrorDescription')

  if (isRouteErrorResponse(error)) {
    code = `${error.status}`
    if (error.status === 404) {
      title = t(route.lang, 'notFoundTitle')
      description = t(route.lang, 'notFoundDescription')
    } else if (error.status >= 500) {
      title = t(route.lang, 'routeServiceUnavailableTitle')
      description = t(route.lang, 'routeServiceUnavailableDescription')
    }
  }

  return (
    <main className="grid min-h-screen min-h-dvh place-items-center p-6">
      <section className="grid w-full max-w-[560px] justify-items-center gap-2.5 rounded-[14px] border border-[var(--border)] bg-[var(--panel)] px-6 py-7 text-center shadow-[0_14px_34px_rgba(23,43,77,0.12)] max-md:px-4 max-md:py-5">
        <p className="m-0 text-[13px] font-bold uppercase tracking-[0.08em] text-[var(--brand)]">{code}</p>
        <h1 className="m-0 text-[clamp(24px,4vw,34px)] leading-[1.18] text-[var(--ink)]">{title}</h1>
        <p className="m-0 max-w-[42ch] text-[var(--muted)]">{description}</p>
        <a
          className="mt-1 inline-flex cursor-pointer items-center justify-center rounded-[10px] border border-[var(--brand)] bg-[var(--brand)] px-3 py-2 text-sm text-white transition-transform duration-150 hover:-translate-y-px dark:text-[#081529]"
          href={homeHref}
        >
          {t(route.lang, 'returnHome')}
        </a>
      </section>
    </main>
  )
}
