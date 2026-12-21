import { useSyncExternalStore } from 'react'

/* Light = "paper" (cream case notes), dark = "night" (the case room).
   First visit follows the device setting; a pick is remembered on this device. */
export type Theme = 'paper' | 'night'
const KEY = 'uxs-theme'
const listeners = new Set<() => void>()

function initial(): Theme {
  try {
    const saved = localStorage.getItem(KEY)
    if (saved === 'paper' || saved === 'night') return saved
  } catch { /* storage blocked */ }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'night' : 'paper'
}

let current: Theme = initial()
document.documentElement.dataset.theme = current

export function setTheme(t: Theme) {
  current = t
  document.documentElement.dataset.theme = t
  try { localStorage.setItem(KEY, t) } catch { /* storage blocked */ }
  listeners.forEach((l) => l())
}

export function useTheme(): Theme {
  return useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l) }, () => current)
}
