import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { getPref, setPref } from '@/db/repo'

export type Theme = 'light' | 'dark' | 'system'
const CACHE_KEY = 'als-theme'

interface ThemeCtx {
  theme: Theme
  resolved: 'light' | 'dark'
  setTheme: (t: Theme) => void
}

const Ctx = createContext<ThemeCtx | null>(null)

function readCache(): Theme {
  try {
    const v = localStorage.getItem(CACHE_KEY)
    return v === 'light' || v === 'dark' ? v : 'system'
  } catch {
    return 'system'
  }
}

const systemDark = () => window.matchMedia('(prefers-color-scheme: dark)').matches

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(readCache)
  const [sysDark, setSysDark] = useState(systemDark)
  const resolved = theme === 'system' ? (sysDark ? 'dark' : 'light') : theme

  useEffect(() => {
    getPref<Theme>('theme', readCache()).then(setThemeState).catch(() => undefined)
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => setSysDark(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', resolved === 'dark')
    document.documentElement.style.colorScheme = resolved
  }, [resolved])

  const setTheme = useCallback((t: Theme) => {
    setThemeState(t)
    // IndexedDB is the source of truth; localStorage only prevents a flash of the wrong theme on load.
    try {
      localStorage.setItem(CACHE_KEY, t)
    } catch {
      /* storage unavailable: preference still saved to IndexedDB */
    }
    void setPref('theme', t)
  }, [])

  return <Ctx.Provider value={{ theme, resolved, setTheme }}>{children}</Ctx.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTheme(): ThemeCtx {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider')
  return ctx
}
