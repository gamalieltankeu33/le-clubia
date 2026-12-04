import { useState } from 'react'
import { Link, useLocation } from '@tanstack/react-router'
import { ChevronDown, Lock, MoreHorizontal, Shield, Sparkles } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/stores/auth-store'
import { BrandLogo } from '@/components/brand-logo'
import { useIsFreeAccount } from '@/components/shared/premium-lock'
import { MAIN_NAV, MORE_NAV, type NavItem } from './nav-items'

/**
 * Barre latérale principale : toujours la même, sur toutes les pages.
 * Desktop : fixe à gauche. Mobile : affichée dans le tiroir.
 */
export function AppSidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { pathname, searchStr } = useLocation()
  const isAdmin = useAuthStore((s) => s.isAdmin)()
  const isFree = useIsFreeAccount()
  const moreActive = MORE_NAV.some((i) => pathname.startsWith(i.matchPrefix))
  const [moreOpen, setMoreOpen] = useState(moreActive)

  const here = pathname + (searchStr || '')

  return (
    <div className="flex h-full w-full flex-col bg-[var(--card)]">
      <div className="flex h-16 shrink-0 items-center px-5">
        <Link to="/app/dashboard" onClick={onNavigate} className="inline-flex">
          <BrandLogo size="sm" variant="primary" asLink={false} />
        </Link>
      </div>

      <nav aria-label="Menu principal" className="flex-1 overflow-y-auto px-3 pb-4">
        <ul className="space-y-1">
          {MAIN_NAV.map((item) => {
            const active = pathname.startsWith(item.matchPrefix)
            return (
              <li key={item.to}>
                <MainLink item={item} active={active} locked={isFree && !item.free} onNavigate={onNavigate} />
                {active && item.children && (
                  <ul className="mb-2 ml-5 mt-1 space-y-0.5 border-l border-[var(--border)] pl-3">
                    {item.children.map((sub) => {
                      const subActive = here === sub.href
                      return (
                        <li key={sub.href}>
                          <Link
                            to={sub.href}
                            onClick={onNavigate}
                            className={cn(
                              'flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-[13px] transition-colors',
                              subActive
                                ? 'font-semibold text-[var(--primary)]'
                                : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]',
                            )}
                          >
                            <sub.icon className="h-3.5 w-3.5 shrink-0" />
                            {sub.label}
                          </Link>
                        </li>
                      )
                    })}
                  </ul>
                )}
              </li>
            )
          })}

          <li>
            <button
              type="button"
              onClick={() => setMoreOpen((v) => !v)}
              aria-expanded={moreOpen}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[var(--muted-foreground)] transition-colors hover:bg-[var(--secondary)] hover:text-[var(--foreground)]"
            >
              <MoreHorizontal className="h-[18px] w-[18px] shrink-0" />
              <span className="flex-1 text-left">Plus</span>
              <ChevronDown className={cn('h-4 w-4 transition-transform', moreOpen && 'rotate-180')} />
            </button>
            {moreOpen && (
              <ul className="mt-1 space-y-1">
                {MORE_NAV.map((item) => (
                  <li key={item.to}>
                    <MainLink
                      item={item}
                      active={pathname.startsWith(item.matchPrefix)}
                      locked={isFree && !item.free}
                      onNavigate={onNavigate}
                    />
                  </li>
                ))}
              </ul>
            )}
          </li>

          {isAdmin && (
            <li className="pt-2">
              <Link
                to="/app/admin"
                onClick={onNavigate}
                className={cn(
                  'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                  pathname.startsWith('/app/admin')
                    ? 'bg-[var(--or)] text-[var(--noir)]'
                    : 'text-[var(--or-deep)] hover:bg-[var(--or)]/10',
                )}
              >
                <Shield className="h-[18px] w-[18px] shrink-0" />
                Administration
              </Link>
            </li>
          )}
        </ul>
      </nav>

      {isFree && (
        <div className="m-3 rounded-2xl border border-[var(--border)] bg-[var(--secondary)] p-4">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-[var(--muted-foreground)]">
            <Sparkles className="h-3.5 w-3.5 text-[var(--primary)]" />
            Compte gratuit
          </p>
          <p className="mt-1.5 text-sm font-semibold leading-snug">
            Débloque tous les programmes, les lives et la communauté.
          </p>
          <Link
            to="/abonnement"
            onClick={onNavigate}
            className="mt-3 flex items-center justify-center rounded-xl bg-[var(--primary)] px-3 py-2 text-sm font-semibold text-white transition hover:brightness-110"
          >
            Rejoindre Le Club
          </Link>
        </div>
      )}
    </div>
  )
}

function MainLink({
  item,
  active,
  locked,
  onNavigate,
}: {
  item: NavItem
  active: boolean
  locked: boolean
  onNavigate?: () => void
}) {
  return (
    <Link
      to={item.to}
      onClick={onNavigate}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
        active
          ? 'bg-[var(--primary)]/10 text-[var(--primary)]'
          : 'text-[var(--foreground)] hover:bg-[var(--secondary)]',
      )}
    >
      <item.icon
        className={cn(
          'h-[18px] w-[18px] shrink-0',
          active ? 'text-[var(--primary)]' : 'text-[var(--muted-foreground)] group-hover:text-[var(--foreground)]',
        )}
      />
      <span className="flex-1 truncate">{item.label}</span>
      {locked && <Lock className="h-3.5 w-3.5 text-[var(--muted-foreground)]/70" aria-label="Réservé aux membres" />}
    </Link>
  )
}
