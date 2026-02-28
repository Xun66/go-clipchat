import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Footer from '../../components/Footer'
import TopBar from '../../components/TopBar'
import { buildRoutePath } from '../../seo/site'
import { buildLandingPath } from '../../utils/path'
import { resolveRuntimeBasePath } from '../../utils/runtimeBase'

function normalizeBase(base) {
  if (!base) {
    return '/'
  }
  return base.endsWith('/') ? base : `${base}/`
}

export default function SeoLayout({
  lang,
  pageType = 'landing',
  children
}) {
  const navigate = useNavigate()
  const menuContainerRef = useRef(null)
  const basePath = useMemo(() => normalizeBase(resolveRuntimeBasePath()), [])
  const [menuOpen, setMenuOpen] = useState(null)
  const [theme, setTheme] = useState('auto')

  useEffect(() => {
    try {
      const stored = String(window.localStorage.getItem('gochat:theme') || 'auto')
      if (stored === 'dark' || stored === 'light' || stored === 'auto') {
        setTheme(stored)
      }
    } catch {
      // ignore storage errors
    }
  }, [])

  useEffect(() => {
    const root = document.documentElement
    root.classList.remove('dark', 'theme-dark', 'theme-light')
    if (theme === 'dark') {
      root.classList.add('dark')
      root.classList.add('theme-dark')
      return
    }
    if (theme === 'light') {
      root.classList.add('theme-light')
      return
    }
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
    if (prefersDark) {
      root.classList.add('dark')
      root.classList.add('theme-dark')
    } else {
      root.classList.add('theme-light')
    }
  }, [theme])

  useEffect(() => {
    const closeMenu = (event) => {
      if (menuContainerRef.current && menuContainerRef.current.contains(event.target)) {
        return
      }
      setMenuOpen(null)
    }
    window.addEventListener('mousedown', closeMenu)
    return () => window.removeEventListener('mousedown', closeMenu)
  }, [])

  return (
    <div className="flex min-h-screen min-h-dvh w-full flex-col text-[var(--ink)]">
      <TopBar
        containerRef={menuContainerRef}
        lang={lang}
        theme={theme}
        menuOpen={menuOpen}
        homeHref={buildLandingPath(basePath, lang)}
        onToggleMenu={(name) => setMenuOpen(name)}
        onSelectLang={(next) => {
          setMenuOpen(null)
          navigate(buildRoutePath(next, pageType))
        }}
        onSelectTheme={(next) => {
          setTheme(next)
          setMenuOpen(null)
          try {
            window.localStorage.setItem('gochat:theme', next)
          } catch {
            // ignore storage errors
          }
        }}
      />

      <main className="flex min-h-0 px-[14px] pb-[34px] pt-6 max-md:px-[10px] max-md:pb-6 max-md:pt-4">
        <div className="mx-auto grid w-full max-w-[980px] gap-[22px]">
          {children}
        </div>
      </main>

      <Footer lang={lang} basePath={basePath} />
    </div>
  )
}
