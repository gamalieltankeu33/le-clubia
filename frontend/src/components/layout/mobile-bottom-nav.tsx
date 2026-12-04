import { Link, useLocation } from '@tanstack/react-router'
import {
  Compass,
  GraduationCap,
  Home,
  MessagesSquare,
  MoreHorizontal,
  type LucideIcon,
} from 'lucide-react'
import { haptic } from '@/lib/haptic'
import { cn } from '@/lib/utils'

interface NavTab {
  to: string
  label: string
  icon: LucideIcon
  /** Match les sous-routes (ex: /app/communaute/$postId reste actif sur "communaute"). */
  matchPrefix?: string
}

const TABS: NavTab[] = [
  { to: '/app/dashboard', label: 'Accueil', icon: Home, matchPrefix: '/app/dashboard' },
  { to: '/app/formations', label: 'Programmes', icon: GraduationCap, matchPrefix: '/app/formations' },
  { to: '/app/ressources', label: 'Guides', icon: Compass, matchPrefix: '/app/ressources' },
  { to: '/app/communaute', label: 'Communauté', icon: MessagesSquare, matchPrefix: '/app/communaute' },
]

/**
 * Bottom navigation visible uniquement sur < lg. Sur l'iPhone X+, la
 * safe-area-inset-bottom est ajoutée pour ne pas que la home indicator
 * masque les onglets.
 *
 * « Plus » ouvre le tiroir avec tout le menu (les notifications sont dans
 * la barre du haut).
 */
export function MobileBottomNav({ onOpenMenu }: { onOpenMenu: () => void }) {
  const { pathname } = useLocation()

  return (
    <nav
      aria-label="Navigation principale"
      className="fixed inset-x-0 bottom-0 z-40 w-full max-w-full overflow-hidden border-t border-[var(--border)] bg-[var(--card)]/90 backdrop-blur-xl lg:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <ul className="flex h-[64px] w-full max-w-full items-stretch justify-around">
        {TABS.map((tab) => {
          const active = tab.matchPrefix
            ? pathname.startsWith(tab.matchPrefix)
            : pathname === tab.to
          return (
            <li key={tab.to} className="flex-1">
              <Link
                to={tab.to}
                onClick={() => haptic('light')}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'group relative flex h-full w-full flex-col items-center justify-center gap-1 touch-manipulation transition-transform',
                  'active:scale-95',
                )}
              >
                <ActiveIndicator visible={active} />
                <tab.icon
                  className={cn(
                    'h-[22px] w-[22px] transition-colors',
                    active
                      ? 'text-[var(--foreground)]'
                      : 'text-[var(--muted-foreground)]',
                  )}
                  // Filled effect via stroke-width sur l'icône active
                  // (lucide n'a pas de "fill" natif sur ces icônes, on
                  // mime "filled" en augmentant le stroke).
                  strokeWidth={active ? 2.4 : 1.8}
                />
                <span
                  className={cn(
                    'text-[10px] tracking-tight',
                    active
                      ? 'font-semibold text-[var(--foreground)]'
                      : 'font-medium text-[var(--muted-foreground)]',
                  )}
                >
                  {tab.label}
                </span>
              </Link>
            </li>
          )
        })}

        {/* Plus — ouvre le tiroir avec tout le menu */}
        <li className="flex-1">
          <button
            type="button"
            onClick={() => {
              haptic('light')
              onOpenMenu()
            }}
            aria-label="Plus de pages"
            className="relative flex h-full w-full flex-col items-center justify-center gap-1 touch-manipulation transition-transform active:scale-95"
          >
            <MoreHorizontal className="h-[22px] w-[22px] text-[var(--muted-foreground)]" strokeWidth={1.8} />
            <span className="text-[10px] font-medium tracking-tight text-[var(--muted-foreground)]">Plus</span>
          </button>
        </li>
      </ul>
    </nav>
  )
}

/** Trait orange en haut de l'item actif — signature visuelle de la nav. */
function ActiveIndicator({ visible }: { visible: boolean }) {
  if (!visible) return null
  return (
    <span
      aria-hidden
      className="absolute left-1/2 top-0 h-0.5 w-10 -translate-x-1/2 rounded-full bg-[var(--accent)]"
    />
  )
}
