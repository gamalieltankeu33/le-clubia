import { useEffect, useState } from 'react'
import { useLocation } from '@tanstack/react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { TopNavigation } from './top-navigation'
import { AppSidebar } from './app-sidebar'
import { RightRail } from './right-rail'
import { MobileBottomNav } from './mobile-bottom-nav'
import { FloatingActionButton } from './floating-action-button'
import { FloatingCoachButton } from '@/components/coach/floating-coach-button'
import { ChatPanel } from '@/components/coach/chat-panel'
import { NotificationPanel } from '@/components/notifications/notification-panel'
import { PageErrorBoundary } from '@/components/shared/page-error-boundary'
import { useNotifications } from '@/lib/use-notifications'

export function AppShell({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { pathname } = useLocation()

  // Init globale des notifications (fetch + realtime).
  useNotifications()

  // Ferme le drawer après navigation
  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  // Bloque le scroll du body quand le drawer est ouvert
  useEffect(() => {
    if (mobileOpen) {
      const prev = document.body.style.overflow
      document.body.style.overflow = 'hidden'
      return () => {
        document.body.style.overflow = prev
      }
    }
  }, [mobileOpen])

  // Colonne de droite (activité) seulement sur la communauté
  const showRightRail = pathname.startsWith('/app/communaute')

  return (
    <div className="flex min-h-screen bg-[var(--background)] max-w-full overflow-x-clip">
      {/* 1. BARRE LATÉRALE PRINCIPALE (desktop, toujours visible) */}
      <aside className="hidden w-[248px] shrink-0 border-r border-[var(--border)] lg:block">
        <div className="sticky top-0 h-screen">
          <AppSidebar />
        </div>
      </aside>

      {/* 2. COLONNE : barre du haut + contenu */}
      <div className="flex min-w-0 flex-1 flex-col">
        <TopNavigation onOpenMobileMenu={() => setMobileOpen(true)} />

        <div className="mx-auto flex w-full max-w-[1400px] flex-1 items-start min-w-0">
          <main
            className="flex-1 min-w-0 max-w-full pb-[80px] lg:pb-0"
            style={{
              scrollPaddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 80px)',
            }}
          >
            <PageErrorBoundary>{children}</PageErrorBoundary>
          </main>

          {showRightRail && (
            <aside className="hidden w-[280px] shrink-0 xl:w-[320px] xl:block">
              <div className="sticky top-16 h-[calc(100vh-4rem)]">
                <RightRail />
              </div>
            </aside>
          )}
        </div>
      </div>

      {/* Drawer mobile pour la sidebar */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              key="overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-40 bg-black/40 lg:hidden"
              onClick={() => setMobileOpen(false)}
              aria-hidden="true"
            />
            <motion.aside
              key="drawer"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="fixed inset-y-0 left-0 z-50 w-[280px] border-r border-[var(--border)] bg-[var(--card)] lg:hidden"
              role="dialog"
              aria-modal="true"
            >
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Fermer le menu"
                className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-lg text-[var(--muted-foreground)] transition-colors hover:bg-[var(--secondary)] hover:text-[var(--foreground)]"
              >
                <X className="h-5 w-5" />
              </button>
              
              <div className="h-full">
                <AppSidebar onNavigate={() => setMobileOpen(false)} />
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Coach IA — bouton flottant + panneau latéral */}
      <FloatingCoachButton />
      <ChatPanel />

      {/* Notifications — panneau latéral droit */}
      <NotificationPanel />

      {/* Mobile : bottom nav + FAB contextuel (cachés sur lg) */}
      <MobileBottomNav onOpenMenu={() => setMobileOpen(true)} />
      <FloatingActionButton />
    </div>
  )
}

