import { Head } from 'vite-react-ssg'
import { t } from '../i18n'
import { buildLandingPath, parseRoutePath } from '../utils/path'

function resolveRoute() {
  if (typeof window === 'undefined') {
    return { basePath: '/', lang: 'en' }
  }
  const route = parseRoutePath(window.location.pathname)
  return { basePath: route.basePath, lang: route.lang }
}

export default function NotFoundPage() {
  const route = resolveRoute()
  const homeHref = buildLandingPath(route.basePath, route.lang)
  const htmlLang = route.lang === 'zh' ? 'zh-CN' : route.lang

  return (
    <>
      <Head>
        <html lang={htmlLang} />
        <title>{t(route.lang, 'notFoundMetaTitle')}</title>
        <meta name="robots" content="noindex,nofollow" />
      </Head>
      <main className="grid min-h-screen min-h-dvh place-items-center p-6">
        <section className="grid w-full max-w-[560px] justify-items-center gap-2.5 rounded-[14px] border border-[var(--border)] bg-[var(--panel)] px-6 py-7 text-center shadow-[0_14px_34px_rgba(23,43,77,0.12)] max-md:px-4 max-md:py-5">
          <p className="m-0 text-[13px] font-bold uppercase tracking-[0.08em] text-[var(--brand)]">404</p>
          <h1 className="m-0 text-[clamp(24px,4vw,34px)] leading-[1.18] text-[var(--ink)]">{t(route.lang, 'notFoundTitle')}</h1>
          <p className="m-0 max-w-[42ch] text-[var(--muted)]">{t(route.lang, 'notFoundDescription')}</p>
          <a
            className="mt-1 inline-flex cursor-pointer items-center justify-center rounded-[10px] border border-[var(--brand)] bg-[var(--brand)] px-3 py-2 text-sm text-white transition-transform duration-150 hover:-translate-y-px dark:text-[#081529]"
            href={homeHref}
          >
            {t(route.lang, 'returnHome')}
          </a>
        </section>
      </main>
    </>
  )
}
