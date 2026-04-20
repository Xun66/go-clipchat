import { getPageCopy } from '../seo/site'

const LANGUAGE_OPTIONS = [
  { code: 'zh', label: '中文' },
  { code: 'en', label: 'English' },
  { code: 'es', label: 'Español' },
  { code: 'fr', label: 'Français' },
  { code: 'ja', label: '日本語' }
]

function menuItemClass(active) {
  return [
    'w-full rounded-[9px] border px-[9px] py-[7px] text-left text-[13px] transition-colors',
    active
      ? 'border-[#9bb7f7] bg-[color-mix(in_srgb,var(--surface-soft)_86%,#eaf1ff_14%)] font-semibold text-[var(--ink)]'
      : 'border-transparent bg-transparent text-[var(--ink)] hover:border-[#c6d7fb] hover:bg-[var(--surface-soft)]'
  ].join(' ')
}

export default function TopBar({
  containerRef,
  lang,
  theme,
  menuOpen,
  homeHref,
  onToggleMenu,
  onSelectLang,
  onSelectTheme,
  shellMaxWidth = '1380px'
}) {
  const copy = getPageCopy(lang)
  const topbar = copy.topbar || {}
  const langBadge = lang === 'zh' ? '中文' : lang === 'en' ? 'EN' : String(lang || '').toUpperCase()
  const themeLabel = theme === 'dark'
    ? (topbar.themeDark || 'Dark')
    : theme === 'light'
      ? (topbar.themeLight || 'Light')
      : (topbar.themeAuto || 'Auto')

  return (
    <header className="border-b border-[var(--border)] bg-[var(--panel)]" ref={containerRef}>
      <div className="mx-auto flex h-[62px] w-full items-center justify-between gap-2.5 px-[18px] max-md:h-[58px] max-md:px-3" style={{ maxWidth: shellMaxWidth }}>
        <div className="flex min-w-0 items-center gap-3.5">
          <a
            className="inline-flex items-center gap-2.5 no-underline"
            href={homeHref || '/'}
            aria-label={topbar.homeAriaLabel || 'ClipChat'}
          >
            <span className="inline-grid h-[34px] w-[34px] place-items-center rounded-[10px] bg-[var(--brand)] text-sm font-bold text-white shadow-[0_8px_18px_rgba(31,95,255,0.22)]">
              CC
            </span>
            <span className="grid gap-px">
              <strong className="text-[15px] leading-[1.15] tracking-[0.01em] text-[var(--ink)]">ClipChat</strong>
              <small className="text-[11px] leading-[1.2] text-[var(--muted)] max-md:text-[10px]">
                {topbar.brandSubline || 'Free anonymous online clipboard'}
              </small>
            </span>
          </a>
          <span className="whitespace-nowrap text-xs leading-[1.3] text-[var(--muted)] max-md:hidden">
            {topbar.brandNote || 'No login. No signup. Just type and send.'}
          </span>
        </div>

        <nav className="flex items-center gap-2" aria-label={topbar.settingsAriaLabel || 'Settings'}>
          <div className="relative">
            <button
              type="button"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-[9px] border border-transparent bg-transparent px-2.5 py-[7px] text-[13px] text-[var(--muted)] transition-colors hover:border-[#cddafb] hover:bg-[var(--surface-soft)] hover:text-[var(--ink)] max-md:px-2"
              aria-label={topbar.languageButtonAriaLabel || 'Language'}
              onClick={() => onToggleMenu(menuOpen === 'lang' ? null : 'lang')}
            >
              <svg className="h-[15px] w-[15px]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
              </svg>
              <span className="max-md:hidden">{langBadge}</span>
              <span className="md:hidden">{String(lang || '').toUpperCase()}</span>
            </button>
            {menuOpen === 'lang' ? (
              <div
                className="absolute right-0 top-[calc(100%+8px)] z-[70] grid min-w-[168px] gap-1 rounded-xl border border-[var(--border)] bg-[var(--panel)] p-2 shadow-[0_12px_30px_rgba(17,24,39,0.18)]"
                role="menu"
                aria-label={topbar.languageMenuAriaLabel || 'Language menu'}
              >
                {LANGUAGE_OPTIONS.map((item) => (
                  <button
                    key={item.code}
                    type="button"
                    className={menuItemClass(lang === item.code)}
                    onClick={() => onSelectLang(item.code)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <div className="relative">
            <button
              type="button"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-[9px] border border-transparent bg-transparent px-2.5 py-[7px] text-[13px] text-[var(--muted)] transition-colors hover:border-[#cddafb] hover:bg-[var(--surface-soft)] hover:text-[var(--ink)] max-md:px-2"
              aria-label={topbar.themeButtonAriaLabel || 'Theme'}
              onClick={() => onToggleMenu(menuOpen === 'theme' ? null : 'theme')}
            >
              <svg className="h-[15px] w-[15px]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
              </svg>
              <span className="max-md:hidden">{themeLabel}</span>
            </button>
            {menuOpen === 'theme' ? (
              <div
                className="absolute right-0 top-[calc(100%+8px)] z-[70] grid min-w-[168px] gap-1 rounded-xl border border-[var(--border)] bg-[var(--panel)] p-2 shadow-[0_12px_30px_rgba(17,24,39,0.18)]"
                role="menu"
                aria-label={topbar.themeMenuAriaLabel || 'Theme menu'}
              >
                <button type="button" className={menuItemClass(theme === 'auto')} onClick={() => onSelectTheme('auto')}>
                  {topbar.themeAuto || 'Auto'}
                </button>
                <button type="button" className={menuItemClass(theme === 'light')} onClick={() => onSelectTheme('light')}>
                  {topbar.themeLight || 'Light'}
                </button>
                <button type="button" className={menuItemClass(theme === 'dark')} onClick={() => onSelectTheme('dark')}>
                  {topbar.themeDark || 'Dark'}
                </button>
              </div>
            ) : null}
          </div>
        </nav>
      </div>
    </header>
  )
}
