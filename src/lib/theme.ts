// Theme: defaults to the OS preference; an explicit choice is saved in localStorage.
// The inline script in index.html applies it before first paint. Keep the key in sync.
import { useEffect, useState } from 'react'

export type Theme = 'light' | 'dark'
const KEY = 'theme'
const media = () => window.matchMedia('(prefers-color-scheme: dark)')

function stored(): string | null {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null // storage blocked (sandboxed frame, strict privacy settings)
  }
}

function current(): Theme {
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light'
}

function apply(theme: Theme) {
  const root = document.documentElement
  root.classList.toggle('dark', theme === 'dark')
  root.style.colorScheme = theme
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(current)

  // Follow OS changes until the user makes an explicit choice.
  useEffect(() => {
    const mq = media()
    const onChange = (e: MediaQueryListEvent) => {
      if (stored()) return
      const next: Theme = e.matches ? 'dark' : 'light'
      apply(next)
      setTheme(next)
    }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const toggle = () => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark'
    apply(next)
    try {
      localStorage.setItem(KEY, next)
    } catch {
      /* private mode: choice just won't persist */
    }
    setTheme(next)
  }

  return { theme, toggle }
}
