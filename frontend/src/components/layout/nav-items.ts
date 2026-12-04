import {
  BookOpen,
  CalendarDays,
  CheckCircle,
  Compass,
  GraduationCap,
  Home,
  MessageSquare,
  MessagesSquare,
  Newspaper,
  PlayCircle,
  Target,
  Trophy,
  Video,
  Bookmark,
  HelpCircle,
  type LucideIcon,
} from 'lucide-react'

export interface SubNavItem {
  /** Chemin + éventuelle query string (ex: /app/events?tab=replays). */
  href: string
  label: string
  icon: LucideIcon
}

export interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  /** Préfixe qui garde l'onglet actif sur les sous-pages. */
  matchPrefix: string
  /** Accessible sans abonnement (sinon un cadenas s'affiche pour un compte gratuit). */
  free?: boolean
  /** Sous-menu affiché sous l'onglet quand il est actif. */
  children?: SubNavItem[]
}

/** Menu principal : le même partout (barre latérale, tiroir mobile). */
export const MAIN_NAV: NavItem[] = [
  { to: '/app/dashboard', label: 'Accueil', icon: Home, matchPrefix: '/app/dashboard', free: true },
  {
    to: '/app/formations',
    label: 'Programmes',
    icon: GraduationCap,
    matchPrefix: '/app/formations',
    free: true,
    children: [
      { href: '/app/formations', label: 'Tous les programmes', icon: BookOpen },
      { href: '/app/formations?filter=progress', label: 'En cours', icon: PlayCircle },
      { href: '/app/formations?filter=done', label: 'Terminés', icon: CheckCircle },
    ],
  },
  { to: '/app/ressources', label: 'Guides', icon: Compass, matchPrefix: '/app/ressources' },
  {
    to: '/app/events',
    label: 'Événements',
    icon: CalendarDays,
    matchPrefix: '/app/events',
    children: [
      { href: '/app/events', label: 'À venir', icon: CalendarDays },
      { href: '/app/events?tab=replays', label: 'Replays', icon: Video },
    ],
  },
  {
    to: '/app/communaute',
    label: 'Communauté',
    icon: MessagesSquare,
    matchPrefix: '/app/communaute',
    children: [
      { href: '/app/communaute', label: 'Discussions', icon: MessagesSquare },
      { href: '/app/communaute?category=questions', label: 'Questions & entraide', icon: HelpCircle },
      { href: '/app/communaute?category=victoires', label: 'Victoires', icon: Trophy },
      { href: '/app/communaute?filter=saved', label: 'Enregistrés', icon: Bookmark },
    ],
  },
]

/** Le reste, rangé sous « Plus ». */
export const MORE_NAV: NavItem[] = [
  { to: '/app/challenges', label: 'Challenges', icon: Target, matchPrefix: '/app/challenges' },
  { to: '/app/messages', label: 'Messagerie', icon: MessageSquare, matchPrefix: '/app/messages' },
  { to: '/app/actualites', label: 'Actualités', icon: Newspaper, matchPrefix: '/app/actualites' },
  { to: '/app/classement', label: 'Classement', icon: Trophy, matchPrefix: '/app/classement' },
]

const TITLES: [string, string][] = [
  ['/app/dashboard', 'Accueil'],
  ['/app/formations', 'Programmes'],
  ['/app/ressources', 'Guides'],
  ['/app/events', 'Événements'],
  ['/app/communaute', 'Communauté'],
  ['/app/challenges', 'Challenges'],
  ['/app/messages', 'Messagerie'],
  ['/app/actualites', 'Actualités'],
  ['/app/classement', 'Classement'],
  ['/app/membres', 'Membres'],
  ['/app/profil', 'Mon compte'],
  ['/app/search', 'Recherche'],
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
