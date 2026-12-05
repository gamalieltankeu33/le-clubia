import { useEffect, useState } from 'react'
import { useLocation } from '@tanstack/react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { TopNavigation } from './top-navigation'
import { JoinOfferDialog } from '@/components/club/join-offer-dialog'
import { AppSidebar } from './app-sidebar'
import { MobileBottomNav } from './mobile-bottom-nav'
import { NotificationPanel } from '@/components/notifications/notification-panel'
import { PageErrorBoundary } from '@/components/shared/page-error-boundary'
import { useNotifications } from '@/lib/use-notifications'
import { useClubTheme } from '@/lib/club-theme'
import { useIsFreeAccount } from '@/components/shared/premium-lock'
import { cn } from '@/lib/utils'

/** Coque de l'espace membre : barre latérale, barre du haut, contenu. */
export function AppShell({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { pathname } = useLocation()

  const isFree = useIsFreeAccount()
  // L'accueil d'un compte gratuit a un dégradé qui prend toute la largeur.
  const fullBleed = isFree && pathname === '/app/dashboard'

  useClubTheme()
  // Init globale des notifications (fetch + realtime).
  useNotifications()

  // Ferme le tiroir après navigation
  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  // Bloque le scroll du body quand le tiroir est ouvert
  useEffect(() => {
    if (!mobileOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [mobileOpen])

  return (
    <div className="flex min-h-screen max-w-full overflow-x-clip bg-[var(--g1)] text-[var(--g12)]">
      <aside className="hidden w-[280px] shrink-0 border-r border-[var(--ga5)] lg:block">
        <div className="sticky top-0 h-screen">
          <AppSidebar />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <TopNavigation onOpenMobileMenu={() => setMobileOpen(true)} />
        <main
          className={cn(
            'mx-auto w-full min-w-0 flex-1 pb-[88px] lg:pb-0',
            !fullBleed && 'max-w-[1320px]',
          )}
          style={{ scrollPaddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 88px)' }}
        >
          <PageErrorBoundary>{children}</PageErrorBoundary>
        </main>
      </div>

      <JoinOfferDialog />

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              key="overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-40 bg-black/50 lg:hidden"
              onClick={() => setMobileOpen(false)}
              aria-hidden="true"
            />
            <motion.aside
              key="drawer"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="fixed inset-y-0 left-0 z-50 w-[280px] border-r border-[var(--ga5)] lg:hidden"
              role="dialog"
              aria-modal="true"
              aria-label="Menu"
            >
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Fermer le menu"
                className="absolute right-3 top-3.5 z-10 flex h-9 w-9 items-center justify-center rounded-full text-[var(--muted-foreground)] hover:bg-[var(--club-raised)] hover:text-[var(--foreground)]"
              >
                <X className="h-5 w-5" />
              </button>
              <AppSidebar onNavigate={() => setMobileOpen(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <NotificationPanel />
      <MobileBottomNav onOpenMenu={() => setMobileOpen(true)} />
    </div>
  )
}
