import { buildLandingPath, joinBasePath } from '../utils/path'
import { getPageCopy } from '../seo/site'

export default function Footer({ lang = 'en', basePath = '/', shellMaxWidth = '1380px' }) {
  const copy = getPageCopy(lang)
  const footer = copy.footer || {}

  const landingHref = buildLandingPath(basePath, lang)
  const privacyHref = joinBasePath(basePath, `${lang}/privacy/`)
  const aboutHref = joinBasePath(basePath, `${lang}/about/`)

  return (
    <footer className="border-t border-[var(--border)] bg-[var(--panel)]">
      <div className="mx-auto w-full px-[18px] pb-[calc(14px+env(safe-area-inset-bottom))] pt-5 max-md:px-3 max-md:py-4" style={{ maxWidth: shellMaxWidth }}>
        <div className="grid grid-cols-3 gap-[18px] max-lg:grid-cols-2 max-md:grid-cols-1 max-md:gap-3.5">
          <section>
            <h3 className="m-0 mb-2 text-sm leading-[1.3] text-[var(--ink)]">{footer.aboutTitle || 'About ClipChat'}</h3>
            <p className="m-0 text-xs leading-[1.55] text-[var(--muted)]">
              {footer.aboutDescription || 'Temporary chat channels with multi-channel support, file sharing, and optional end-to-end encryption.'}
            </p>
          </section>

          <section>
            <h3 className="m-0 mb-2 text-sm leading-[1.3] text-[var(--ink)]">{footer.linksTitle || 'Quick links'}</h3>
            <ul className="m-0 grid list-none gap-1.5 p-0">
              <li><a className="text-xs text-[var(--muted)] no-underline hover:text-[var(--brand)] hover:underline" href={landingHref}>{footer.guideLabel || 'Guide'}</a></li>
              <li><a className="text-xs text-[var(--muted)] no-underline hover:text-[var(--brand)] hover:underline" href={privacyHref}>{footer.privacyLabel || copy.nav?.privacy || 'Privacy'}</a></li>
              <li><a className="text-xs text-[var(--muted)] no-underline hover:text-[var(--brand)] hover:underline" href={aboutHref}>{footer.aboutLabel || copy.nav?.about || 'About'}</a></li>
            </ul>
          </section>

          <section>
            <h3 className="m-0 mb-2 text-sm leading-[1.3] text-[var(--ink)]">{footer.contact || 'Contact'}</h3>
            <ul className="m-0 grid list-none gap-1.5 p-0">
              <li><a className="text-xs text-[var(--muted)] no-underline hover:text-[var(--brand)] hover:underline" href="mailto:contact@clipchat.com">contact@clipchat.com</a></li>
              <li>
                <a
                  className="text-xs text-[var(--muted)] no-underline hover:text-[var(--brand)] hover:underline"
                  href="https://github.com/yourusername/go-chatroom"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub
                </a>
              </li>
            </ul>
          </section>
        </div>

        <div className="mt-3.5 border-t border-[var(--border)] pt-3">
          <p className="m-0 text-center text-xs text-[var(--muted)]">&copy; {new Date().getFullYear()} clipchat.cc {footer.rights || 'All rights reserved.'}</p>
        </div>
      </div>
    </footer>
  )
}
