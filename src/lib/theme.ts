import { Capacitor, SystemBars, SystemBarsStyle } from '@capacitor/core'
import { useEffect, useState } from 'react'

export type Theme = 'system' | 'light' | 'dark'

// Keep in sync with the inline script in index.html, which applies the theme
// before React loads to avoid a flash of the wrong colors.
const STORAGE_KEY = 'theme'
const DARK_QUERY = '(prefers-color-scheme: dark)'

function readStoredTheme(): Theme {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    return stored === 'light' || stored === 'dark' ? stored : 'system'
  } catch {
    return 'system' // storage can be unavailable (privacy mode, blocked cookies)
  }
}

function applyTheme(theme: Theme) {
  const dark = theme === 'dark' || (theme === 'system' && window.matchMedia(DARK_QUERY).matches)
  document.documentElement.classList.toggle('dark', dark)
  document.documentElement.style.colorScheme = dark ? 'dark' : 'light'
  // In the Android app, match the status bar icons to the app (light icons on dark, and vice versa).
  if (Capacitor.isNativePlatform()) {
    void SystemBars.setStyle({ style: dark ? SystemBarsStyle.Dark : SystemBarsStyle.Light })
  }
}

/**
 * Light/dark/system theme. The choice is persisted in localStorage; "system"
 * removes it and follows the OS setting live.
 */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(readStoredTheme)

  useEffect(() => {
    applyTheme(theme)
    try {
      if (theme === 'system') localStorage.removeItem(STORAGE_KEY)
      else localStorage.setItem(STORAGE_KEY, theme)
    } catch {
      // Not persisting is fine; the theme still applies for this visit.
    }

    if (theme !== 'system') return
    const media = window.matchMedia(DARK_QUERY)
    const onChange = () => applyTheme('system')
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [theme])

  return [theme, setTheme] as const
}
