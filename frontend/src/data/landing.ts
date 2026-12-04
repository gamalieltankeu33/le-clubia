// ─────────────────────────────────────────────────────────────────────
// Contenus de la landing (page d'accueil).
//
// Tous les textes, liens, semaines, FAQ et témoignages sont ici, pour les
// changer sans toucher aux composants. Les prix sont dans ./pricing.ts.
//
// Repère : chaque contenu encore manquant contient « [À REMPLIR ».
// ─────────────────────────────────────────────────────────────────────

/** Interrupteurs d'affichage des sections. */
export const SHOW_TESTIMONIALS = false // passer à true quand les vrais témoignages sont prêts
export const SHOW_TRUST_BAR = true // bandeau de logos qui défile sous le hero

export const LINKS = {
  /** Lien de la chaîne WhatsApp. [À REMPLIR] — tant qu'il est vide, on renvoie vers le WhatsApp de contact. */
  whatsappChannel: '',
  whatsappContactFallback: 'https://wa.me/33744125798',
  /** Où mènent les boutons « Commencer » (aucune offre 90 jours n'existe encore côté paiement). */
  start: '/auth',
  login: '/auth',
  cgu: '/cgu',
  privacy: '/confidentialite',
  legal: '/mentions-legales',
} as const

export const whatsappHref = LINKS.whatsappChannel || LINKS.whatsappContactFallback

export const BRAND = {
  name: 'Le Club IA',
  tagline: "L'école IA francophone",
  copyrightYear: 2027,
}

// ── Hero ─────────────────────────────────────────────────────────────
/**
 * Mot qui tourne dans le titre, avec le logo de l'outil qu'on y utilise.
 * Les logos sont dans public/logos/ (servis par le site, aucun appel externe).
 * Pour changer un outil : déposer son logo dans public/logos/ et modifier la ligne.
 */
export type RotatingWord = { word: string; tool: string; logo: string }

export const HERO = {
  titleStart: 'Apprends à créer des',
  titleEnd: 'en 30 jours',
  rotatingWords: [
    { word: 'vidéos IA', tool: 'Higgsfield', logo: '/logos/higgsfield.png' },
    { word: 'sites web', tool: 'Framer', logo: '/logos/framer.svg' },
    { word: 'automatisations', tool: 'n8n', logo: '/logos/n8n.svg' },
    { word: 'agents IA', tool: 'Claude', logo: '/logos/claude.svg' },
    { word: 'agents vocaux', tool: 'ElevenLabs', logo: '/logos/elevenlabs.svg' },
    { word: 'applications', tool: 'Lovable', logo: '/logos/lovable.svg' },
  ] as RotatingWord[],
  subtitle:
    "Un parcours guidé pour apprendre l'IA en créant de vrais projets : vidéos, sites, automatisations et agents. Chaque exercice est corrigé. Tu construis quelque chose de concret en 30 jours, sinon on te rembourse.",
}

// ── Bandeau de logos qui défile sous le hero ─────────────────────────
// Aujourd'hui : les outils enseignés (comme sur l'ancienne page).
// Pour afficher les entreprises avec lesquelles tu as collaboré :
//   1. dépose leurs logos dans public/logos/entreprises/
//   2. remplace la liste ci-dessous
//   3. change le titre, ex. « Ils m'ont fait confiance »
export const TRUST_TITLE = 'Les outils que tu vas maîtriser'
export const TRUST_LOGOS: { name: string; src: string }[] = [
  { name: 'ChatGPT', src: '/logos/outils/openai.svg' },
  { name: 'Claude', src: '/logos/outils/claude.svg' },
  { name: 'Gemini', src: '/logos/outils/gemini.svg' },
  { name: 'Mistral', src: '/logos/outils/mistral.svg' },
  { name: 'Midjourney', src: '/logos/outils/midjourney.svg' },
  { name: 'Runway', src: '/logos/outils/runway.svg' },
  { name: 'Make', src: '/logos/outils/make.svg' },
  { name: 'Zapier', src: '/logos/outils/zapier.svg' },
  { name: 'n8n', src: '/logos/outils/n8n.svg' },
  { name: 'Notion', src: '/logos/outils/notion.svg' },
  { name: 'Canva', src: '/logos/outils/canva.svg' },
  { name: 'ElevenLabs', src: '/logos/outils/elevenlabs.svg' },
  { name: 'Hugging Face', src: '/logos/outils/huggingface.svg' },
  { name: 'Perplexity', src: '/logos/outils/perplexity.svg' },
]

// ── Problème et méthode ──────────────────────────────────────────────
export const METHOD_ACCENT_LAST = true // la dernière ligne de la boucle en couleur d'accent

export const METHOD = {
  title: "Tout ce qu'il faut pour apprendre, créer et gagner avec l'IA",
  text: "Beaucoup veulent maîtriser l'IA sans savoir par où commencer. On regarde une vidéo, on teste un outil quelques jours, puis on revient à tout faire à la main. Le Club IA te donne un chemin clair.",
  loop: [
    'Apprends une chose.',
    'Mets-la en pratique tout de suite.',
    'Fais corriger ton travail.',
    "Recommence, jusqu'à ce que l'IA travaille pour toi.",
  ],
  closing: "Pas besoin d'être technique. Il te faut un chemin, et quelqu'un qui vérifie ton travail.",
}

// ── Parcours de 30 jours ─────────────────────────────────────────────
export interface Week {
  num: number
  from: number
  to: number
  name: string
  learn: string
  build: string
}

export const WEEKS: Week[] = [
  {
    num: 1,
    from: 1,
    to: 7,
    name: "Les fondations de l'IA",
    learn:
      'Comment marchent les IA, bien leur parler, ChatGPT et Claude au-delà du chatbot : projets, artefacts, Skills, connecteurs.',
    build: 'Ton premier assistant réutilisable et Claude connecté à tes outils.',
  },
  {
    num: 2,
    from: 8,
    to: 14,
    name: 'Créer du contenu avec l\'IA',
    learn:
      'Images, voix off, vidéos sans montrer son visage, documentaires YouTube, micro-dramas, montage avec Claude.',
    build: 'Ta première vidéo publiée.',
  },
  {
    num: 3,
    from: 15,
    to: 21,
    name: 'Sites et applications',
    learn: 'Vibe-coding, cahier des charges avec Claude, design, mise en ligne, nom de domaine.',
    build: 'Ton site en ligne.',
  },
  {
    num: 4,
    from: 22,
    to: 30,
    name: 'Systèmes IA et premiers clients',
    learn:
      'Automatisations et agents avec Claude, choisir son offre, fixer son prix, trouver ses premiers clients.',
    build: 'Une automatisation qui tourne et ton offre publiée.',
  },
]

export const JOURNEY_30 = {
  title: 'Ton parcours de 30 jours',
  intro:
    "Chaque semaine, un module s'ouvre : tu apprends, tu pratiques tout de suite et tu repars avec quelque chose de concret.",
  hint: 'Fais glisser pour voir ce que tu construis chaque semaine →',
  after:
    'Après les 30 jours : 30 jours de défis pratiques, puis 30 jours sur un projet réel. Ta certification se débloque au jour 90.',
}

// ── Tu n'apprends jamais seul ────────────────────────────────────────
export type SupportIcon = 'live' | 'community' | 'review' | 'replay'

export const SUPPORT = {
  title: "Tu n'apprends jamais seul",
  intro: "Un parcours en ligne, mais jamais en solo : des lives, une communauté et une vraie correction de ton travail.",
  cards: [
    {
      icon: 'live',
      title: 'Lives chaque semaine',
      text: "Deux rendez-vous fixes pour avancer avec les autres et poser tes questions en direct.",
      bullets: [
        'Mardi : un live sur un thème (Claude, vidéo IA, sites, business)',
        "Jeudi : questions-réponses et correction d'exercices",
        'Tous les lives disponibles en replay',
      ],
    },
    {
      icon: 'community',
      title: 'Une communauté sur WhatsApp',
      text: "L'endroit où tu partages ce que tu construis et où tu débloques tes questions du quotidien.",
      bullets: ["De l'entraide entre membres", 'Un modérateur pour garder le cap', 'Tes questions gardées pour le live'],
    },
    {
      icon: 'review',
      title: 'Chaque exercice corrigé',
      text: "Tu ne restes pas seul face à ton travail : chaque rendu reçoit un retour clair et utile.",
      bullets: ['Un retour sous 48 h', 'Ce qui marche, ce qu\'il faut corriger', 'Des projets que tu peux montrer'],
    },
    {
      icon: 'replay',
      title: 'Les replays et ressources',
      text: "Tout ce qu'il te faut pour reprendre où tu en étais, à ton rythme.",
      bullets: ['Les lives rangés par module', 'Des prompts prêts à l\'emploi', 'Des modèles à réutiliser'],
    },
  ] as { icon: SupportIcon; title: string; text: string; bullets: string[] }[],
}

// ── Résultats des membres (masqué tant que SHOW_TESTIMONIALS = false) ─
export interface Testimonial {
  photo: string
  name: string // prénom + initiale, ex. « Awa K. »
  built: string
  quote: string
}

export const RESULTS = {
  title: 'Nos membres créent, publient et se font payer',
  testimonials: [
    { photo: '', name: '[À REMPLIR]', built: '[À REMPLIR : ce qu\'il/elle a construit]', quote: '[À REMPLIR : citation réelle d\'un testeur de janvier]' },
    { photo: '', name: '[À REMPLIR]', built: '[À REMPLIR]', quote: '[À REMPLIR]' },
    { photo: '', name: '[À REMPLIR]', built: '[À REMPLIR]', quote: '[À REMPLIR]' },
  ] as Testimonial[],
  ticker: [
    { name: '[À REMPLIR]', result: '[À REMPLIR : une ligne de résultat]' },
    { name: '[À REMPLIR]', result: '[À REMPLIR]' },
    { name: '[À REMPLIR]', result: '[À REMPLIR]' },
    { name: '[À REMPLIR]', result: '[À REMPLIR]' },
  ],
}

// ── Parcours de 90 jours ─────────────────────────────────────────────
export const JOURNEY_90 = {
  title: '30 jours pour apprendre, 90 jours pour être certifié',
  steps: [
    {
      label: 'Mois 1',
      name: 'Formation',
      summary: 'Les 4 semaines du parcours.',
      details: [
        'Un module s\'ouvre chaque semaine.',
        ...WEEKS.map((w) => `Semaine ${w.num} : ${w.name}`),
      ],
    },
    {
      label: 'Mois 2',
      name: 'Pratique',
      summary: '4 défis guidés.',
      details: ['Une vidéo.', 'Un site.', 'Une automatisation.', 'Ton offre.'],
    },
    {
      label: 'Mois 3',
      name: 'Projet réel',
      summary: 'Un projet concret, présenté au Démo Day.',
      details: [
        'Un projet pour un vrai client ou pour ton business.',
        'Présenté au Démo Day devant la communauté.',
      ],
    },
  ],
  badge: 'Certifié Club IA',
}

// ── Inclus + prix ────────────────────────────────────────────────────
export const INCLUDED = [
  'Les 4 semaines de formation',
  'Les 4 défis pratiques',
  'Le projet réel et le Démo Day',
  'Les lives du mardi et du jeudi',
  'La communauté WhatsApp',
  'La correction de chaque exercice',
  'La certification',
]

// ── Garantie et certificat ───────────────────────────────────────────
export const GUARANTEE = {
  title: 'Construis quelque chose de concret en 30 jours, ou on te rembourse.',
  // ⚠️ Doit être identique au texte des CGU. [À VÉRIFIER avant mise en ligne]
  text: "Fais les exercices pendant 30 jours. Si tu n'as rien construit, on te rembourse intégralement. Va au bout des 90 jours et tu repars avec de vrais projets à montrer et un certificat à ton nom.",
  certificate: {
    heading: 'Certifié Club IA',
    namePlaceholder: 'Ton nom',
    signatures: ['Gamaliel Tankeu'],
  },
}

// ── Où en es-tu avec l'IA ? ──────────────────────────────────────────
export const LEVELS = {
  title: "Où en es\u2011tu avec l'IA ?",
  options: [
    {
      label: 'Je débute',
      tag: 'Débutant',
      stepTitle: 'Le mois 1 : la formation',
      stepNum: '01',
      answer:
        "Parfait. Le parcours part de zéro : la semaine 1 t'apprend à bien parler aux IA, et chaque leçon indique si elle se fait sur téléphone ou s'il faut un ordinateur. À la fin du mois, tu as déjà publié une vidéo et mis un site en ligne.",
    },
    {
      label: "J'utilise déjà l'IA tous les jours",
      tag: 'Intermédiaire',
      stepTitle: 'Le mois 2 : la pratique',
      stepNum: '02',
      answer:
        "Tu vas passer du chatbot aux systèmes : projets, Skills, connecteurs, automatisations et agents. Tu avances vite sur les bases, et les corrections te font gagner les heures que tu perds à tâtonner.",
    },
    {
      label: 'Je veux en faire mon métier',
      tag: 'Pro',
      stepTitle: 'Le mois 3 : le projet réel',
      stepNum: '03',
      answer:
        "La semaine 4 et les mois 2 et 3 sont faits pour toi : choisir ton offre, fixer ton prix, trouver tes premiers clients, puis livrer un projet réel présenté au Démo Day. Tu repars avec un portfolio et un certificat.",
    },
  ],
}

// ── Mot des fondateurs ───────────────────────────────────────────────
export const FOUNDERS = {
  title: 'Le mot du fondateur',
  quote: "L'IA ne doit pas rester l'affaire de quelques-uns. Elle doit servir à ceux qui la font travailler, ici, en français.",
  people: [{ name: 'Gamaliel Tankeu', role: 'Fondateur du Club IA', photo: '/founders/gamaliel.jpg' }],
  paragraphs: [
    "J'ai créé le Club IA parce que je voyais la même chose partout : des gens motivés qui regardent des heures de vidéos sur l'IA, en anglais, sans jamais rien construire. Pendant ce temps, l'IA change déjà la façon de travailler, de vendre et de créer. Je ne voulais pas que l'Afrique francophone regarde ce changement passer.",
    "Le Club est fait pour toi si tu pars de zéro, si tu veux faire grandir ton activité, ou si tu veux vendre des services IA. Tout est en français, pensé pour le téléphone, et payable en Mobile Money. Tu n'as pas besoin d'être technique, tu as besoin d'être régulier.",
    "Ma promesse est simple : ici, on apprend en faisant, pas en regardant. Chaque semaine, tu construis quelque chose de réel, tu reçois un retour, et tu avances. Dans 90 jours, tu n'auras pas seulement compris l'IA : tu sauras t'en servir.",
  ],
  /** Signature manuscrite (PNG transparent). Vide = emplacement [À REMPLIR]. */
  signatureImage: '/founders/signature.png',
}

// ── FAQ ──────────────────────────────────────────────────────────────
export const FAQ = [
  {
    q: 'Est-ce pour moi ?',
    a: "Oui si tu as regardé beaucoup de contenus sur l'IA sans rien construire, si tu veux aller plus loin, si tu as un business à faire tourner avec l'IA, ou si tu veux vendre des services IA. Non si tu cherches de l'argent facile ou quelqu'un qui fait le travail à ta place.",
  },
  {
    q: 'Faut-il être technique ?',
    a: "Non. Tout part de zéro, et chaque leçon indique si elle se fait sur téléphone ou s'il faut un ordinateur.",
  },
  { q: 'Combien de temps par jour ?', a: '[À REMPLIR, ex. 30 à 60 minutes]' },
  {
    q: 'Qu\'est-ce que je vais construire ?',
    a: 'Un assistant IA, une vidéo, un site, une automatisation, puis 4 défis et un projet réel.',
  },
  {
    q: 'Et si je prends du retard ?',
    a: "Tes modules restent ouverts, tu as jusqu'au jour 90 pour tout rendre, et tu peux prolonger d'un mois.",
  },
  { q: 'Combien ça coûte ?', a: 'À partir de 25 € par mois (environ 16 400 FCFA), sans renouvellement automatique.' },
  { q: 'Comment je paie ?', a: 'Par Mobile Money (Orange Money, Wave, MTN, Moov) ou par carte.' },
  { q: "L'abonnement se renouvelle-t-il tout seul ?", a: 'Non.' },
  {
    q: 'Que se passe-t-il juste après le paiement ?',
    a: 'Tu reçois tes accès par e-mail et WhatsApp, et le lien de la communauté.',
  },
  { q: "Et si je n'ai rien construit ?", a: 'La garantie s\'applique (voir plus haut).' },
  {
    q: 'Où trouver de l\'aide quand je bloque ?',
    a: "Dans la communauté WhatsApp, au live du jeudi, et auprès de l'équipe pour l'accès et le paiement.",
  },
]

export const FAQ_TITLE = 'Avant de te lancer'

export const FINAL_CTA = {
  title: "Apprends l'IA en construisant.",
  titleAccent: "Commence aujourd'hui.",
}
