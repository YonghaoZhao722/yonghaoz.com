import { useSyncExternalStore } from 'react'

const THEME_STORAGE_KEY = 'yonghaoz-theme'
const THEME_COLORS = { light: '#f7f7f4', dark: '#1c1b19' }

function subscribeToTheme(onStoreChange) {
  if (typeof document === 'undefined') return () => {}
  const observer = new MutationObserver(onStoreChange)
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  })
  const media = window.matchMedia('(prefers-color-scheme: dark)')
  media.addEventListener('change', onStoreChange)
  return () => {
    observer.disconnect()
    media.removeEventListener('change', onStoreChange)
  }
}

function getThemeSnapshot() {
  const attr = document.documentElement.getAttribute('data-theme')
  if (attr === 'dark' || attr === 'light') return attr
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

const serverThemeSnapshot = () => 'light'

export function useResolvedTheme() {
  return useSyncExternalStore(subscribeToTheme, getThemeSnapshot, serverThemeSnapshot)
}

export function applySiteTheme(next) {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  const matchesSystem = next === systemTheme

  try {
    if (matchesSystem) localStorage.removeItem(THEME_STORAGE_KEY)
    else localStorage.setItem(THEME_STORAGE_KEY, next)
  } catch {
    // Storage unavailable.
  }

  root.setAttribute('data-theme', next)
  root.style.colorScheme = next

  let active = document.querySelector('meta[name="theme-color"][data-theme-active]')
  if (matchesSystem) {
    if (active) active.parentNode?.removeChild(active)
  } else {
    if (!active) {
      active = document.createElement('meta')
      active.setAttribute('name', 'theme-color')
      active.setAttribute('data-theme-active', '')
      const first = document.querySelector('meta[name="theme-color"]')
      if (first) first.parentNode?.insertBefore(active, first)
      else document.head.appendChild(active)
    }
    active.setAttribute('content', THEME_COLORS[next])
  }
}
