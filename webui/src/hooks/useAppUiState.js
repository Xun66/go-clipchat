import { useEffect, useState } from 'react'
import { MOBILE_LAYOUT_QUERY } from '../constants'

export default function useAppUiState({ menuContainerRef }) {
  const [theme, setTheme] = useState('auto')
  const [menuOpen, setMenuOpen] = useState(null)
  const [mainHeight, setMainHeight] = useState(null)

  useEffect(() => {
    const closeMenu = (event) => {
      if (menuContainerRef.current && menuContainerRef.current.contains(event.target)) {
        return
      }
      setMenuOpen(null)
    }
    window.addEventListener('mousedown', closeMenu)
    return () => window.removeEventListener('mousedown', closeMenu)
  }, [menuContainerRef])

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
      try {
        window.localStorage.setItem('gochat:theme', theme)
      } catch {
        // ignore storage errors
      }
      return
    }
    if (theme === 'light') {
      root.classList.add('theme-light')
      try {
        window.localStorage.setItem('gochat:theme', theme)
      } catch {
        // ignore storage errors
      }
      return
    }
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
    if (prefersDark) {
      root.classList.add('dark')
      root.classList.add('theme-dark')
    } else {
      root.classList.add('theme-light')
    }
    try {
      window.localStorage.setItem('gochat:theme', theme)
    } catch {
      // ignore storage errors
    }
  }, [theme])

  useEffect(() => {
    const updateMainHeight = () => {
      const headerHeight = menuContainerRef.current?.getBoundingClientRect().height || 0
      const viewportHeight = window.innerHeight || document.documentElement.clientHeight || 0
      const nextHeight = Math.max(0, Math.floor(viewportHeight - headerHeight - 100))
      setMainHeight((prev) => (prev === nextHeight ? prev : nextHeight))
    }

    const mediaQuery = typeof window.matchMedia === 'function'
      ? window.matchMedia(MOBILE_LAYOUT_QUERY)
      : null
    let listeningToResize = false

    const syncResizeListener = () => {
      const shouldListen = !mediaQuery?.matches
      if (shouldListen === listeningToResize) {
        return
      }
      if (shouldListen) {
        window.addEventListener('resize', updateMainHeight)
      } else {
        window.removeEventListener('resize', updateMainHeight)
      }
      listeningToResize = shouldListen
    }

    const handleViewportModeChange = () => {
      syncResizeListener()
      updateMainHeight()
    }

    updateMainHeight()
    syncResizeListener()

    if (mediaQuery) {
      if (typeof mediaQuery.addEventListener === 'function') {
        mediaQuery.addEventListener('change', handleViewportModeChange)
      } else {
        mediaQuery.addListener(handleViewportModeChange)
      }
    }

    return () => {
      if (mediaQuery) {
        if (typeof mediaQuery.removeEventListener === 'function') {
          mediaQuery.removeEventListener('change', handleViewportModeChange)
        } else {
          mediaQuery.removeListener(handleViewportModeChange)
        }
      }
      if (listeningToResize) {
        window.removeEventListener('resize', updateMainHeight)
      }
    }
  }, [menuContainerRef])

  return {
    theme,
    setTheme,
    menuOpen,
    setMenuOpen,
    mainHeight
  }
}
