// Media kit de Gamaliel (créateur de contenu IA), page /media-kit envoyée aux marques.
// Chiffres fournis par Gamaliel : à mettre à jour ici uniquement.

export type Lang = 'en' | 'fr'
type T = { en: string; fr: string }

/** Adresse affichée dans « Let's work together ». Vide : le bloc e-mail est masqué. */
export const CONTACT_EMAIL = 'gamalielkelman@gmail.com'

export const PHOTO = '/media-kit/gamaliel.webp'

export const PLATFORMS = [
  { key: 'facebook', name: 'Facebook', followers: 628_000 },
  { key: 'tiktok', name: 'TikTok', followers: 219_000 },
  { key: 'instagram', name: 'Instagram', followers: 203_000 },
  { key: 'youtube', name: 'YouTube', followers: 14_000 },
] as const

export const TOTAL_FOLLOWERS = PLATFORMS.reduce((sum, p) => sum + p.followers, 0) // 1 064 000

export const AGES = [
  { range: '18-24', pct: 11.1 },
  { range: '25-34', pct: 21.9 },
  { range: '35-44', pct: 24.7 },
  { range: '45-54', pct: 19.8 },
  { range: '55-64', pct: 13.4 },
]

export const COUNTRIES: { flag: string; name: T }[] = [
  { flag: '🇫🇷', name: { en: 'France', fr: 'France' } },
  { flag: '🇧🇪', name: { en: 'Belgium', fr: 'Belgique' } },
  { flag: '🇨🇦', name: { en: 'Canada', fr: 'Canada' } },
  { flag: '🇸🇳', name: { en: 'Senegal', fr: 'Sénégal' } },
  { flag: '🇨🇲', name: { en: 'Cameroon', fr: 'Cameroun' } },
  { flag: '🇩🇪', name: { en: 'Germany', fr: 'Allemagne' } },
]

export const BRANDS = [
  { name: 'Higgsfield', logo: 'higgsfield.png' },
  { name: 'Hostinger', logo: 'hostinger.svg' },
  { name: 'Manus', logo: 'manus.svg' },
  { name: 'Emergent', logo: 'emergent.png' },
  { name: 'Alibaba.com', logo: 'alibaba.svg' },
  { name: 'InVideo', logo: 'invideo.svg' },
  { name: 'Filmora', logo: 'filmora.svg' },
  { name: 'Temu', logo: 'temu.svg', wide: true },
  { name: 'TopView', logo: 'topview.svg' },
  { name: 'Pollo AI', logo: 'pollo.png' },
  { name: 'Joybuy', logo: 'joybuy.png' },
  { name: 'Finom', logo: 'finom.svg' },
]

export const COPY = {
  metaTitle: {
    en: 'Gamaliel · Media Kit · AI content creator',
    fr: 'Gamaliel · Media kit · Créateur de contenu IA',
  },
  navContact: { en: 'Contact', fr: 'Contact' },
  eyebrow: { en: 'Media kit 2026', fr: 'Media kit 2026' },
  heroTitle: { en: 'Partner with Gamaliel', fr: 'Travaillez avec Gamaliel' },
  heroRole: { en: 'AI content creator · Founder of Le Club IA', fr: 'Créateur de contenu IA · Fondateur du Club IA' },
  heroLead: {
    en: 'I turn new AI tools into short, clear videos that a large French-speaking audience watches, saves and puts to use. Your product, shown in action, to people ready to try it.',
    fr: 'Je transforme les nouveaux outils d’IA en vidéos courtes et claires, qu’une large audience francophone regarde, enregistre et met en pratique. Votre produit, montré en action, à des gens prêts à l’essayer.',
  },
  ctaPrimary: { en: 'Work with me', fr: 'Travailler ensemble' },
  ctaSecondary: { en: 'See the numbers', fr: 'Voir les chiffres' },
  chipFollowers: { en: 'followers', fr: 'abonnés' },
  chipViews: { en: 'views / month', fr: 'vues / mois' },

  audienceEyebrow: { en: 'Audience', fr: 'Audience' },
  totalLabel: { en: 'followers across 4 platforms', fr: 'abonnés sur 4 plateformes' },
  shareOfTotal: { en: 'of total', fr: 'du total' },

  viewsValue: { en: '6M+', fr: '6 M+' },
  viewsLabel: { en: 'Views every month', fr: 'Vues chaque mois' },
  viewsNote: { en: 'Minimum, across all platforms', fr: 'Au minimum, toutes plateformes' },
  engagementValue: { en: '3.5%', fr: '3,5 %' },
  engagementLabel: { en: 'Engagement rate', fr: 'Taux d’engagement' },
  engagementNote: { en: 'Likes, comments, shares and saves', fr: 'J’aime, commentaires, partages, enregistrements' },

  demoEyebrow: { en: 'Who watches', fr: 'Qui regarde' },
  demoTitle: { en: 'A French-speaking audience, on three continents', fr: 'Une audience francophone, sur trois continents' },
  ageTitle: { en: 'Age', fr: 'Âge' },
  countriesTitle: { en: 'Top countries', fr: 'Pays principaux' },

  brandsEyebrow: { en: 'Brand partnerships', fr: 'Partenariats' },
  brandsTitle: { en: 'Brands I’ve worked with', fr: 'Ils m’ont fait confiance' },
  brandsMore: { en: '…and dozens more', fr: '…et des dizaines d’autres' },

  offersEyebrow: { en: 'What I offer', fr: 'Mes offres' },
  offersTitle: { en: 'Two formats, one goal: people who try your product', fr: 'Deux formats, un objectif : que les gens essaient votre produit' },
  from: { en: 'from', fr: 'à partir de' },

  whyTitle: { en: 'Why brands work with me', fr: 'Pourquoi les marques travaillent avec moi' },

  contactTitle: { en: 'Let’s work together', fr: 'Travaillons ensemble' },
  contactLead: {
    en: 'Launching a tool, a feature or a campaign for French-speaking markets? Tell me about it: I reply with ideas and a clear proposal.',
    fr: 'Vous lancez un outil, une fonctionnalité ou une campagne sur les marchés francophones ? Parlez-m’en : je réponds avec des idées et une proposition claire.',
  },
  emailLabel: { en: 'Email', fr: 'E-mail' },
  copy: { en: 'Copy', fr: 'Copier' },
  copied: { en: 'Copied', fr: 'Copié' },
  openGmail: { en: 'Open in Gmail', fr: 'Ouvrir dans Gmail' },
  openMailApp: { en: 'Open in my email app', fr: 'Ouvrir dans ma messagerie' },
  emailSubject: { en: 'Partnership', fr: 'Partenariat' },
  emailSoon: { en: 'Contact email coming soon.', fr: 'Adresse de contact bientôt disponible.' },
  footer: { en: 'Gamaliel · Le Club IA', fr: 'Gamaliel · Le Club IA' },
} satisfies Record<string, T>

export const OFFERS: { icon: 'short' | 'long'; title: T; price: number; body: T; points: T[] }[] = [
  {
    icon: 'short',
    title: { en: 'Short-form video', fr: 'Vidéo courte (short-form)' },
    price: 800,
    body: {
      en: 'A vertical video built around your product: a real use case, shown on screen, in the tutorial style my audience follows every day.',
      fr: 'Une vidéo verticale construite autour de votre produit : un vrai cas d’usage, montré à l’écran, dans le format tutoriel que mon audience suit chaque jour.',
    },
    points: [
      { en: 'Reels, TikTok, Shorts', fr: 'Reels, TikTok, Shorts' },
      { en: 'Script approved by you', fr: 'Script validé par vous' },
      { en: 'Link and call to action', fr: 'Lien et appel à l’action' },
    ],
  },
  {
    icon: 'long',
    title: { en: 'Long-form video', fr: 'Vidéo longue (long-form)' },
    price: 1000,
    body: {
      en: 'An in-depth video that walks through your tool from first click to final result, so viewers understand it and know exactly how to start.',
      fr: 'Une vidéo approfondie qui parcourt votre outil du premier clic au résultat final : on comprend, et on sait exactement comment commencer.',
    },
    points: [
      { en: 'Full walkthrough', fr: 'Démonstration complète' },
      { en: 'Script approved by you', fr: 'Script validé par vous' },
      { en: 'Link in description', fr: 'Lien en description' },
    ],
  },
]

export const WHY: T[] = [
  { en: '1M+ followers across Facebook, TikTok, Instagram and YouTube', fr: 'Plus d’1 million d’abonnés sur Facebook, TikTok, Instagram et YouTube' },
  { en: '6M+ views every month', fr: 'Plus de 6 millions de vues chaque mois' },
  { en: 'Direct reach into French-speaking markets: Europe, Canada and Africa', fr: 'Un accès direct aux marchés francophones : Europe, Canada et Afrique' },
  { en: 'Tutorial-style content: your product shown working, not just mentioned', fr: 'Du contenu tutoriel : votre produit montré en action, pas seulement cité' },
  { en: 'Trusted by AI and tech brands like Higgsfield, Hostinger and Manus', fr: 'Choisi par des marques IA et tech comme Higgsfield, Hostinger et Manus' },
  { en: 'Clear brief, fast turnaround, professional delivery', fr: 'Brief clair, livraison rapide et professionnelle' },
]

export function formatFull(n: number, lang: Lang) {
  return new Intl.NumberFormat(lang === 'fr' ? 'fr-FR' : 'en-US').format(n)
}

export function formatShort(n: number, lang: Lang) {
  if (n >= 1_000_000) {
    const v = (n / 1_000_000).toFixed(2).replace(/0$/, '')
    return lang === 'fr' ? `${v.replace('.', ',')} M` : `${v}M`
  }
  const k = Math.round(n / 1000)
  return lang === 'fr' ? `${k} k` : `${k}K`
}

export function formatPrice(usd: number, lang: Lang) {
  const n = formatFull(usd, lang)
  return lang === 'fr' ? `${n} $` : `$${n}`
}
