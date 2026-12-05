import { Link, useLocation } from '@tanstack/react-router'
import { Shield } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/stores/auth-store'
import { BrandLogo } from '@/components/brand-logo'
import { useIsFreeAccount } from '@/components/shared/premium-lock'
import { solidButton } from '@/components/club/page'
import { MAIN_NAV, type NavItem } from './nav-items'
import { openJoinOffer } from '@/components/club/join-offer-dialog'

/**
 * Barre latérale de l'espace membre. Desktop : fixe à gauche.
 * Mobile : dans le tiroir ouvert par « Plus ».
 */
export function AppSidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { pathname } = useLocation()
  const isAdmin = useAuthStore((s) => s.isAdmin)()
  const isFree = useIsFreeAccount()
  const profile = useAuthStore((s) => s.profile)

  // Contact est séparé du reste par un trait, comme dans l'exemple.
  const main = MAIN_NAV.filter((i) => i.to !== '/app/contact')
  const contact = MAIN_NAV.filter((i) => i.to === '/app/contact')

  return (
    <div className="flex h-full w-full flex-col bg-[var(--g1)] text-[var(--g12)]">
      <div className="flex h-[74px] shrink-0 items-center px-4">
        <Link to="/app/dashboard" onClick={onNavigate} className="inline-flex items-center gap-2">
          <BrandLogo size="sm" display="mark" asLink={false} />
          <span className="text-[21px] font-bold leading-none tracking-[-0.02em]">le club ia</span>
        </Link>
      </div>

      <nav aria-label="Menu principal" className="flex-1 overflow-y-auto px-2 pt-2">
        <ul className="space-y-1">
          {main.map((item) => (
            <NavRow key={item.to} item={item} active={pathname.startsWith(item.matchPrefix)} onNavigate={onNavigate} />
          ))}
        </ul>
        <div className="mx-2 my-4 h-px bg-[var(--ga5)]" />
        <ul className="space-y-1">
          {contact.map((item) => (
            <NavRow key={item.to} item={item} active={pathname.startsWith(item.matchPrefix)} onNavigate={onNavigate} />
          ))}
          {isAdmin && (
            <NavRow
              item={{ to: '/app/admin', label: 'Administration', icon: Shield, matchPrefix: '/app/admin' }}
              active={pathname.startsWith('/app/admin')}
              onNavigate={onNavigate}
            />
          )}
        </ul>
      </nav>

      <div className="p-2">
        <div className="relative overflow-hidden rounded-[12px] border border-[var(--ga5)] bg-[var(--g2)]">
          <div className="h-16 bg-gradient-to-b from-[var(--ga4)] to-transparent" />
          <div className="relative -mt-8 flex flex-col gap-3 px-3 pb-3">
            {profile?.avatar_url ? (
              <img src={profile.avatar_url} alt="" className="h-11 w-11 rounded-full border border-[var(--ga5)] object-cover" />
            ) : (
              <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--ga5)] bg-[var(--g4)] text-[15px] font-semibold">
                {(profile?.first_name?.[0] ?? '?').toUpperCase()}
              </span>
            )}
            {isFree ? (
              <>
                <div>
                  <p className="text-[18px] font-semibold leading-[27px] tracking-[-0.012em]">Compte gratuit</p>
                  <p className="mt-1 text-[14px] leading-[21px] text-[var(--g11)]">
                    Rejoins Le Club pour débloquer tous les programmes.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate?.()
                    openJoinOffer()
                  }} className={cn(solidButton, 'w-full')}>
                  Rejoindre Le Club
                </button>
              </>
            ) : (
              <>
                <div>
                  <p className="text-[18px] font-semibold leading-[27px] tracking-[-0.012em]">
                    {isAdmin ? 'Administrateur' : 'Membre du Club'}
                  </p>
                  <p className="mt-1 text-[14px] leading-[21px] text-[var(--g11)]">Tous les programmes sont ouverts.</p>
                </div>
                <Link
                  to="/app/compte"
                  search={{ tab: 'abonnement' } as never}
                  onClick={onNavigate}
                  className={cn(solidButton, 'w-full')}
                >
                  Mon abonnement
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function NavRow({ item, active, onNavigate }: { item: NavItem; active: boolean; onNavigate?: () => void }) {
  return (
    <li>
      <Link
        to={item.to}
        onClick={onNavigate}
        aria-current={active ? 'page' : undefined}
        className={cn(
          'relative flex h-11 w-full items-center gap-2 rounded-[8px] border pl-[13px] pr-[7px] transition-colors',
          active ? 'border-[var(--ga5)] bg-[var(--ga3)]' : 'border-transparent hover:bg-[var(--ga3)]',
        )}
      >
        {active && <span className="absolute -left-[5px] top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-full bg-[var(--club-accent)]" />}
        <item.icon
          className={cn('h-[18px] w-[18px] shrink-0', active ? 'text-[var(--club-accent)]' : 'text-[var(--g11)]')}
          strokeWidth={2}
        />
        <span
          className={cn(
            'flex-1 whitespace-nowrap text-[16px] font-semibold leading-[1.4] tracking-[-0.32px]',
            active ? 'text-[var(--g12)]' : 'text-[var(--g11)]',
          )}
        >
          {item.label}
        </span>
      </Link>
    </li>
  )
}
