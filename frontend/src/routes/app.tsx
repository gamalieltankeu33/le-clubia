import { useEffect } from 'react'
import { createFileRoute, Outlet, redirect, useLocation } from '@tanstack/react-router'
import { AppShell } from '@/components/layout/app-shell'
import { useRequireAuth } from '@/lib/use-require-auth'

// Espaces retirés de l'espace membre. Les données restent en base ; les
// anciennes adresses renvoient vers l'accueil. Les pages d'admin restent.
const HIDDEN_PREFIXES = [
  '/app/communaute',
  '/app/messages',
  '/app/actualites',
  '/app/classement',
  '/app/challenges',
  '/app/membres',
  '/app/search',
]

export const Route = createFileRoute('/app')({
  beforeLoad: ({ location }) => {
    if (HIDDEN_PREFIXES.some((p) => location.pathname.startsWith(p))) {
      throw redirect({ to: '/app/dashboard' })
    }
  },
  component: AppLayout,
})

function AppLayout() {
  const { pathname } = useLocation()

  // Déblocage automatique des clics en cas de résidu de Dropdown/Modal Radix UI lors de la navigation
  useEffect(() => {
    document.body.style.pointerEvents = ''
  }, [pathname])

  // Tout compte connecté entre dans /app, même sans abonnement : un compte
  // gratuit voit les programmes (verrouillés) et l'accueil de présentation.
  // Les vidéos restent protégées par la RLS.
  const allowed = useRequireAuth({ requireOnboarded: true })
  if (!allowed) return null

  return (
    <AppShell>
      <Outlet />
    </AppShell>
  )
}
