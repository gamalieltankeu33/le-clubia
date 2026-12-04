import { useEffect } from 'react'
import { createFileRoute, Outlet, useLocation } from '@tanstack/react-router'
import { AppShell } from '@/components/layout/app-shell'
import { useRequireAuth } from '@/lib/use-require-auth'
import { LevelUpListener } from '@/components/gamification/level-up-listener'

export const Route = createFileRoute('/app')({
  component: AppLayout,
})

function AppLayout() {
  const { pathname } = useLocation()

  // Déblocage automatique des clics en cas de résidu de Dropdown/Modal Radix UI lors de la navigation
  useEffect(() => {
    document.body.style.pointerEvents = ''
  }, [pathname])

  // Tout compte connecté entre dans /app, même sans abonnement : un compte
  // gratuit voit tout le catalogue (verrouillé), ouvre les formations
  // gratuites, et chaque page réservée affiche son écran de déblocage
  // (useIsGuestFormationUser). Les vidéos restent protégées par la RLS.
  const allowed = useRequireAuth({ requireOnboarded: true })
  if (!allowed) return null

  return (
    <AppShell>
      <Outlet />
      <LevelUpListener />
    </AppShell>
  )
}
