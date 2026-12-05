import { Link, useLocation } from '@tanstack/react-router'
import { ArrowRight, Shield, Sparkles } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/stores/auth-store'
import { BrandLogo } from '@/components/brand-logo'
import { useIsFreeAccount } from '@/components/shared/premium-lock'
import { MAIN_NAV } from './nav-items'

/**
 * Barre latérale de l'espace membre. Desktop : fixe à gauche.
 * Mobile : dans le tiroir ouvert par « Plus ».
 */
export function AppSidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { pathname } = useLocation()
  const isAdmin = useAuthStore((s) => s.isAdmin)()
  const isFree = useIsFreeAccount()

  return (
    <div className="flex h-full w-full flex-col bg-[var(--club-shell)]">
      <div className="flex h-16 shrink-0 items-center px-5">
        <Link to="/app/dashboard" onClick={onNavigate} className="inline-flex">
          <BrandLogo size="sm" variant="primary" asLink={false} />
        </Link>
      </div>

      <nav aria-label="Menu principal" className="flex-1 overflow-y-auto px-3 py-2">
        <ul className="space-y-1">
          {MAIN_NAV.map((item) => {
            const active = pathname.startsWith(item.matchPrefix)
            return (
              <li key={item.to}>
                <Link
                  to={item.to}
                  onClick={onNavigate}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-medium transition-colors',
                    active
                      ? 'bg-[var(--club-raised)] text-[var(--foreground)]'
                      : 'text-[var(--muted-foreground)] hover:bg-[var(--club-raised)] hover:text-[var(--foreground)]',
                  )}
                >
                  <item.icon
                    className={cn('h-5 w-5 shrink-0', active && 'text-[var(--club-accent)]')}
                    strokeWidth={active ? 2.2 : 1.8}
                  />
                  {item.label}
                </Link>
              </li>
            )
          })}
          {isAdmin && (
            <li className="pt-3">
              <Link
                to="/app/admin"
                onClick={onNavigate}
                className={cn(
                  'flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-medium transition-colors',
                  pathname.startsWith('/app/admin')
                    ? 'bg-[var(--club-raised)] text-[var(--foreground)]'
                    : 'text-[var(--muted-foreground)] hover:bg-[var(--club-raised)] hover:text-[var(--foreground)]',
                )}
              >
                <Shield className="h-5 w-5 shrink-0" strokeWidth={1.8} />
                Administration
              </Link>
            </li>
          )}
        </ul>
      </nav>

      <div className="p-3">
        {isFree ? (
          <Link
            to="/abonnement"
            onClick={onNavigate}
            className="group block rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 transition hover:border-[var(--club-accent)]"
          >
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[var(--muted-foreground)]">
              <span className="h-2 w-2 rounded-full bg-[var(--muted-foreground)]" />
              Compte gratuit
            </p>
            <p className="mt-2 text-sm font-semibold leading-snug text-[var(--foreground)]">
              Passe membre pour débloquer tous les programmes.
            </p>
            <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-[var(--club-accent)]">
              Rejoindre Le Club
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>
        ) : (
          <Link
            to="/app/compte"
            search={{ tab: 'abonnement' } as never}
            onClick={onNavigate}
            className="block rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 transition hover:border-[var(--club-accent)]"
          >
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[var(--club-accent)]">
              <Sparkles className="h-3.5 w-3.5" />
              {isAdmin ? 'Administrateur' : 'Membre du Club'}
            </p>
            <p className="mt-1.5 text-sm text-[var(--muted-foreground)]">Accès à tous les programmes.</p>
          </Link>
        )}
      </div>
    </div>
  )
}
