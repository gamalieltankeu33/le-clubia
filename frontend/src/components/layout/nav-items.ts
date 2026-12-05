import { CalendarDays, Compass, GraduationCap, Home, LifeBuoy, type LucideIcon } from 'lucide-react'

export interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  /** Préfixe qui garde l'onglet actif sur les sous-pages. */
  matchPrefix: string
}

/** Menu de l'espace membre (barre latérale, tiroir et barre mobile). */
export const MAIN_NAV: NavItem[] = [
  { to: '/app/dashboard', label: 'Accueil', icon: Home, matchPrefix: '/app/dashboard' },
  { to: '/app/formations', label: 'Programmes', icon: GraduationCap, matchPrefix: '/app/formations' },
  { to: '/app/ressources', label: 'Guides', icon: Compass, matchPrefix: '/app/ressources' },
  { to: '/app/events', label: 'Événements', icon: CalendarDays, matchPrefix: '/app/events' },
  { to: '/app/contact', label: 'Contact', icon: LifeBuoy, matchPrefix: '/app/contact' },
]

const TITLES: [string, string][] = [
  ['/app/dashboard', 'Accueil'],
  ['/app/formations', 'Programmes'],
  ['/app/ressources', 'Guides'],
  ['/app/events', 'Événements'],
  ['/app/contact', 'Contact'],
  ['/app/compte', 'Mon compte'],
  ['/app/admin', 'Administration'],
]

/** Titre affiché dans la barre du haut selon la page. */
export function pageTitle(pathname: string): string {
  return TITLES.find(([p]) => pathname.startsWith(p))?.[1] ?? 'Le Club IA'
}

/** Lien WhatsApp affiché dans la barre du haut. */
export const WHATSAPP_URL = `https://wa.me/33744125798?text=${encodeURIComponent(
  "Bonjour ! J'ai une question sur Le Club IA.",
)}`
