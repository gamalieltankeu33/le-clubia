import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'

/** Thème de l'espace membre : suivre l'appareil, ou forcer clair / sombre. */
export type ClubThemePref = 'system' | 'light' | 'dark'

const STORAGE_KEY = 'club-theme'
const QUERY = '(prefers-color-scheme: dark)'
const listeners = new Set<() => void>()

function readPref(): ClubThemePref {
  try {
    const v = localStorage.getItem(STORAGE_KEY)
    return v === 'light' || v === 'dark' ? v : 'system'
  } catch {
    return 'system'
  }
}

function subscribe(cb: () => void) {
  listeners.add(cb)
  const mq = window.matchMedia(QUERY)
  mq.addEventListener('change', cb)
  return () => {
    listeners.delete(cb)
    mq.removeEventListener('change', cb)
  }
}

/** Choix du thème, partagé par tous les composants (réglages, menu du compte). */
export function useClubThemePref() {
  const [pref, setPrefState] = useState<ClubThemePref>(readPref)
  useEffect(() => {
    const sync = () => setPrefState(readPref())
    listeners.add(sync)
    return () => {
      listeners.delete(sync)
    }
  }, [])

  const setPref = useCallback((next: ClubThemePref) => {
    try {
      if (next === 'system') localStorage.removeItem(STORAGE_KEY)
      else localStorage.setItem(STORAGE_KEY, next)
    } catch {
      /* navigation privée : le choix vaut pour la visite */
    }
    setPrefState(next)
    listeners.forEach((l) => l())
  }, [])

  return { pref, setPref }
}

/**
 * Applique le thème sur <html> tant que le composant est monté
 * (espace membre, onboarding). Par défaut : suit l'appareil.
 */
export function useClubTheme() {
  const { pref } = useClubThemePref()
  const systemDark = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  )
  const resolved: 'light' | 'dark' = pref === 'system' ? (systemDark ? 'dark' : 'light') : pref

  useEffect(() => {
    const root = document.documentElement
    root.dataset.clubTheme = resolved
    root.classList.toggle('dark', resolved === 'dark')
    return () => {
      delete root.dataset.clubTheme
      root.classList.remove('dark')
    }
  }, [resolved])

  return resolved
}
