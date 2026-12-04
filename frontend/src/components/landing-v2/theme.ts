import { useCallback, useState, useSyncExternalStore } from 'react'

/** Choix du visiteur : suivre l'appareil, ou forcer clair / sombre. */
export type ThemePref = 'system' | 'light' | 'dark'

const STORAGE_KEY = 'lv-theme'
const QUERY = '(prefers-color-scheme: dark)'

function readPref(): ThemePref {
  try {
    const v = localStorage.getItem(STORAGE_KEY)
    return v === 'light' || v === 'dark' ? v : 'system'
  } catch {
    return 'system'
  }
}

function subscribeSystem(cb: () => void) {
  const mq = window.matchMedia(QUERY)
  mq.addEventListener('change', cb)
  return () => mq.removeEventListener('change', cb)
}

/**
 * Thème de la landing (n'affecte pas l'espace membre).
 * Le choix est gardé dans le navigateur ; « Système » suit le réglage du téléphone ou de l'ordinateur.
 */
export function useLandingTheme() {
  const [pref, setPrefState] = useState<ThemePref>(readPref)
  const systemDark = useSyncExternalStore(
    subscribeSystem,
    () => window.matchMedia(QUERY).matches,
    () => false,
  )

  const setPref = useCallback((next: ThemePref) => {
    setPrefState(next)
    try {
      if (next === 'system') localStorage.removeItem(STORAGE_KEY)
      else localStorage.setItem(STORAGE_KEY, next)
    } catch {
      /* stockage indisponible (navigation privée) : le choix vaut pour la visite */
    }
  }, [])

  const resolved: 'light' | 'dark' = pref === 'system' ? (systemDark ? 'dark' : 'light') : pref
  return { pref, setPref, resolved }
}
