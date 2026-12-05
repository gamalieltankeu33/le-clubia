import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from '@tanstack/react-router'
import { ArrowRight, ChevronDown, CreditCard, LogOut, Menu, Monitor, Moon, Settings, Shield, Sparkles, Sun, User, X } from 'lucide-react'
import { NotificationBell } from '@/components/notifications/notification-bell'
import { BrandLogo } from '@/components/brand-logo'
import { AvatarDisplay } from '@/components/avatar-display'
import { useAuthStore } from '@/stores/auth-store'
import { useIsFreeAccount } from '@/components/shared/premium-lock'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'
import { WELCOME_OFFER, isOfferActive } from '@/lib/offer'
import { useClubThemePref, type ClubThemePref } from '@/lib/club-theme'
import { pageTitle, WHATSAPP_URL } from './nav-items'
import { openJoinOffer } from '@/components/club/join-offer-dialog'

const OFFER_DISMISS_KEY = 'clubia-offer-banner-dismissed'

/** Barre du haut : bandeau d'offre (comptes gratuits), titre de la page, actions. */
export function TopNavigation({ onOpenMobileMenu }: { onOpenMobileMenu: () => void }) {
  const isFree = useIsFreeAccount()
  return (
    <div className="sticky top-0 z-40 w-full">
      {isFree && <OfferBanner />}
      <TopBar onOpenMobileMenu={onOpenMobileMenu} />
    </div>
  )
}

function OfferBanner() {
  const [hidden, setHidden] = useState(() => {
    try {
      return sessionStorage.getItem(OFFER_DISMISS_KEY) === '1'
    } catch {
      return false
    }
  })
  const offerOn = isOfferActive()
  if (hidden) return null

  function dismiss() {
    setHidden(true)
    try {
      sessionStorage.setItem(OFFER_DISMISS_KEY, '1')
    } catch {
      /* navigation privée */
    }
  }

  return (
    <div className="flex h-[49px] items-center gap-3 border-b border-[var(--ga5)] bg-[var(--g1)] px-3 sm:px-4">
      <span className="hidden shrink-0 items-center gap-1 rounded-full bg-[var(--club-accent)] px-2 py-0.5 text-[12px] font-medium text-white sm:inline-flex">
        <Sparkles className="h-3 w-3" />
        {offerOn ? `-${WELCOME_OFFER.percent} %` : 'Le Club'}
      </span>
      <p className="min-w-0 flex-1 truncate text-[14px] text-[var(--g11)]">
        {offerOn
          ? `-${WELCOME_OFFER.percent} % sur ton premier mois dans Le Club, pour une durée limitée.`
          : "Tous les programmes, les lives et leurs replays t'attendent dans Le Club."}
      </p>
      <button
        type="button"
        onClick={openJoinOffer}
        className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-[6px] bg-[#D4F048] pl-3 pr-2.5 text-[14px] font-medium tracking-[-0.004em] text-[#090A0A] transition hover:brightness-105"
      >
        Rejoindre
        <ArrowRight className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={dismiss}
        aria-label="Masquer le bandeau"
        className="shrink-0 p-1 text-[var(--g11)] transition hover:text-[var(--g12)]"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  )
}

function TopBar({ onOpenMobileMenu }: { onOpenMobileMenu: () => void }) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const profile = useAuthStore((s) => s.profile)
  const isAdmin = useAuthStore((s) => s.isAdmin)()
  const isFree = useIsFreeAccount()
  const signOut = useAuthStore((s) => s.signOut)

  // Sur l'accueil d'un compte gratuit, la barre est transparente tant
  // qu'on est en haut de la page : le dégradé passe dessous.
  const overHero = isFree && pathname === '/app/dashboard'
  const [atTop, setAtTop] = useState(true)
  useEffect(() => {
    if (!overHero) return
    const onScroll = () => setAtTop(window.scrollY < 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [overHero])
  const clear = overHero && atTop

  const fullName = [profile?.first_name, profile?.last_name].filter(Boolean).join(' ') || 'Mon compte'
  const status = isAdmin ? 'Admin' : isFree ? 'Gratuit' : 'Membre'

  async function handleSignOut() {
    await signOut()
    navigate({ to: '/auth' })
  }

  return (
    <header
      className={cn(
        'border-b transition-colors duration-300',
        clear ? 'border-transparent bg-transparent' : 'border-[var(--ga5)] bg-[var(--g1)]',
      )}
    >
      <div className="flex h-16 items-center gap-3 px-4 lg:h-[74px] lg:px-6">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Ouvrir le menu"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--ga5)] bg-[var(--g2)] text-[var(--g11)] hover:bg-[var(--ga3)] lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>
        <Link to="/app/dashboard" className="inline-flex items-center gap-2 sm:hidden" aria-label="Accueil">
          <BrandLogo size="sm" display="mark" asLink={false} />
          <span className="whitespace-nowrap text-[18px] font-bold leading-none tracking-[-0.02em] text-[var(--g12)]">le club ia</span>
        </Link>
        <h1
          className={cn(
            'hidden min-w-0 flex-1 truncate text-[24px] font-semibold leading-[1.1] tracking-[-0.48px] text-[var(--g12)] sm:block',
            clear && 'sm:invisible',
          )}
        >
          {pageTitle(pathname)}
        </h1>

        <div className="ml-auto flex items-center gap-2">
          <IconLink href={WHATSAPP_URL} label="Nous écrire sur WhatsApp" external>
            <WhatsAppIcon />
          </IconLink>
          <NotificationBell className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--ga5)] bg-[var(--g2)] text-[var(--g11)] transition-colors hover:bg-[var(--ga3)] hover:text-[var(--g12)]" />

          {/* Non modal : le verrou de défilement de Radix met overflow:hidden sur
              <body>, ce qui (avec overflow-x:clip sur <html>) décroche la barre
              collante. Si la page était défilée, la barre et le menu sortaient
              alors de l'écran. */}
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger className="flex items-center gap-3 rounded-[64px] border border-[var(--g7)] bg-[var(--g5)] py-1 pl-1.5 pr-1.5 transition-colors hover:bg-[var(--g6)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--g8)] dark:border-[var(--g7)]">
              <AvatarDisplay
                avatarUrl={profile?.avatar_url}
                firstName={profile?.first_name}
                lastName={profile?.last_name}
                email={user?.email}
                size="sm"
              />
              <span className="hidden max-w-[140px] truncate text-[14px] font-medium text-[var(--g12)] md:block">{fullName}</span>
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--ga4)] text-[var(--g11)]">
                <ChevronDown className="h-3.5 w-3.5" />
              </span>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="mt-2 w-60">
              <div className="flex items-center justify-between gap-2 p-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{fullName}</p>
                  {user?.email && <p className="truncate text-xs text-[var(--muted-foreground)]">{user.email}</p>}
                </div>
                <StatusPill status={status} />
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="cursor-pointer" onSelect={() => navigate({ to: '/app/compte', search: { tab: undefined } })}>
                <User className="mr-2 h-4 w-4" />
                Mon profil
              </DropdownMenuItem>
              <DropdownMenuItem
                className="cursor-pointer"
                onSelect={() => navigate({ to: '/app/compte', search: { tab: 'abonnement' } as never })}
              >
                <CreditCard className="mr-2 h-4 w-4" />
                Abonnement
              </DropdownMenuItem>
              <DropdownMenuItem
                className="cursor-pointer"
                onSelect={() => navigate({ to: '/app/compte', search: { tab: 'parametres' } as never })}
              >
                <Settings className="mr-2 h-4 w-4" />
                Paramètres
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <ThemeRow />
              <DropdownMenuSeparator />
              {isFree && (
                <DropdownMenuItem
                  className="cursor-pointer font-semibold text-[var(--primary)]"
                  onSelect={() => openJoinOffer()}
                >
                  <Sparkles className="mr-2 h-4 w-4" />
                  Rejoindre Le Club
                </DropdownMenuItem>
              )}
              {isAdmin && (
                <DropdownMenuItem className="cursor-pointer" onSelect={() => navigate({ to: '/app/admin' })}>
                  <Shield className="mr-2 h-4 w-4" />
                  Administration
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="cursor-pointer text-red-600 focus:bg-red-50 focus:text-red-700"
                onSelect={() => void handleSignOut()}
              >
                <LogOut className="mr-2 h-4 w-4" />
                Se déconnecter
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  )
}

function StatusPill({ status, className }: { status: 'Admin' | 'Gratuit' | 'Membre'; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide',
        status === 'Membre' && 'bg-[var(--primary)]/10 text-[var(--primary)]',
        status === 'Gratuit' && 'bg-[var(--secondary)] text-[var(--muted-foreground)]',
        status === 'Admin' && 'bg-[var(--or)]/15 text-[var(--or-deep)]',
        className,
      )}
    >
      {status}
    </span>
  )
}

function IconLink({
  href,
  label,
  external,
  children,
}: {
  href: string
  label: string
  external?: boolean
  children: React.ReactNode
}) {
  return (
    <a
      href={href}
      aria-label={label}
      title={label}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className="hidden h-11 w-11 items-center justify-center rounded-full border border-[var(--ga5)] bg-[var(--g2)] text-[var(--g11)] transition-colors hover:bg-[var(--ga3)] hover:text-[var(--g12)] sm:flex"
    >
      {children}
    </a>
  )
}

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91A9.85 9.85 0 0 0 12.04 2Zm0 18.15h-.01a8.23 8.23 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24a8.24 8.24 0 0 1 8.24 8.25c0 4.54-3.7 8.23-8.24 8.23Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.17.25-.64.81-.78.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.15.17-.25.25-.42.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.23.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.1-.22-.16-.47-.28Z" />
    </svg>
  )
}

const THEMES: { value: ClubThemePref; label: string; Icon: typeof Sun }[] = [
  { value: 'system', label: 'Système', Icon: Monitor },
  { value: 'light', label: 'Clair', Icon: Sun },
  { value: 'dark', label: 'Sombre', Icon: Moon },
]

/** Choix du thème dans le menu du compte. */
function ThemeRow() {
  const { pref, setPref } = useClubThemePref()
  return (
    <div className="flex items-center justify-between gap-2 px-2 py-1.5">
      <span className="text-sm">Thème</span>
      <div role="radiogroup" aria-label="Thème" className="flex rounded-full border border-[var(--border)] p-0.5">
        {THEMES.map(({ value, label, Icon }) => (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={pref === value}
            aria-label={label}
            title={label}
            onClick={(e) => {
              e.preventDefault()
              setPref(value)
            }}
            className={cn(
              'flex h-7 w-7 items-center justify-center rounded-full transition-colors',
              pref === value
                ? 'bg-[var(--club-raised)] text-[var(--foreground)]'
                : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]',
            )}
          >
            <Icon className="h-3.5 w-3.5" />
          </button>
        ))}
      </div>
    </div>
  )
}
