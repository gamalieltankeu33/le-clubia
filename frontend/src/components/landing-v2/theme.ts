import { useCallback, useState, useSyncExternalStore } from 'react'

/** Choix du visiteur : suivre l'appareil, ou forcer clair / sombre. */
export type ThemePref = 'system' | 'light' | 'dark'

const STORAGE_KEY = 'lv-theme'
const QUERY = '(prefers-color-scheme: dark)'

function readPref(): ThemePref {
  try {
    const v = localStorage.getItem(STORAGE_KEY)
    return v === 'dark' || v === 'system' ? v : 'light'
  } catch {
    return 'light'
  }
}

function subscribeSystem(cb: () => void) {
  const mq = window.matchMedia(QUERY)
  mq.addEventListener('change', cb)
  return () => mq.removeEventListener('change', cb)
}

/**
 * Thème de la landing (n'affecte pas l'espace membre).
 * Clair par défaut. Le visiteur peut passer en Sombre ou Système (qui suit le réglage
 * du téléphone ou de l'ordinateur) ; son choix est gardé dans le navigateur.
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
      // Clair = défaut : rien à mémoriser.
      if (next === 'light') localStorage.removeItem(STORAGE_KEY)
      else localStorage.setItem(STORAGE_KEY, next)
    } catch {
      /* stockage indisponible (navigation privée) : le choix vaut pour la visite */
    }
  }, [])

  const resolved: 'light' | 'dark' = pref === 'system' ? (systemDark ? 'dark' : 'light') : pref
  return { pref, setPref, resolved }
}
