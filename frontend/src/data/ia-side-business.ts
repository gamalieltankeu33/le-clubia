// ─────────────────────────────────────────────────────────────────────
// Contenus de la page /ia-side-business (accompagnement individuel 6 mois).
//
// Le prix n'est volontairement pas affiché sur la page : il est annoncé
// dans la description du rendez-vous Calendly et dans ses questions.
// Aucun témoignage ni chiffre de résultat tant qu'ils ne sont pas réels.
// ─────────────────────────────────────────────────────────────────────

export const BOOKING = {
  /** Rendez-vous Calendly « Appel découverte · IA Side Business ». */
  calendlyLink: 'https://calendly.com/gamalielkelman/appel-decouverte',
  duration: '45 min',
  callName: 'Appel découverte',
  ctaLabel: 'Réserver mon appel découverte',
  ctaShort: 'Réserver mon appel',
}

export const PROGRAM_NAME = 'IA Side Business'

export const HERO = {
  eyebrow: 'Accompagnement individuel · 6 mois',
  title: 'Crée ta seconde source de revenus',
  titleAccent: 'avec l’IA.',
  subtitle:
    'En 6 mois, tu lances ton business en ligne, accompagné pas à pas par Gamaliel. Même si tu pars de zéro, même avec un emploi à temps plein.',
  callTitle: 'Pendant l’appel découverte, on regarde',
  callPoints: [
    'Ta situation et le temps dont tu disposes',
    'La voie qui te correspond le mieux',
    'Si l’accompagnement est fait pour toi',
  ],
  reassurance: ['45 min en visio', 'Gratuit et sans engagement', 'En français'],
}

export const PAINS = {
  title: 'Tu as les idées. Il te manque le chemin.',
  intro:
    'Tu sais que l’IA ouvre des portes. Tu as regardé des vidéos, testé ChatGPT, noté des idées. Mais des mois plus tard, rien n’a changé : pas d’offre, pas de client, pas un euro de plus.',
  items: [
    { title: 'Tout regarder', text: 'Des heures de vidéos et de tutoriels, sans jamais passer à l’action.' },
    { title: 'Tout tester', text: 'Un nouvel outil chaque semaine, et aucun projet qui avance.' },
    { title: 'Te disperser', text: 'Dix idées de business en tête, et aucune vraiment lancée.' },
    { title: 'Repousser', text: 'Le travail, la fatigue, la famille : le projet passe toujours après.' },
    { title: 'Ne pas oser vendre', text: 'Ne pas savoir quoi proposer, à qui, ni à quel prix.' },
    { title: 'Rester seul(e)', text: 'Personne pour te dire si tu vas dans la bonne direction.' },
  ],
}

export const REAL_ISSUE = {
  title: 'Savoir utiliser l’IA ne rapporte rien tout seul.',
  intro:
    'Ce qui rapporte, c’est une offre claire, des personnes précises à qui la proposer, et des actions chaque semaine. C’est exactement ce qu’on construit ensemble.',
  alone: {
    label: 'Seul(e)',
    steps: [
      'Tu hésites entre plusieurs idées pendant des semaines',
      'Tu apprends des outils sans savoir lesquels serviront',
      'Tu publies quand tu as le temps, puis tu arrêtes',
      'Tu n’oses pas annoncer de prix',
    ],
  },
  together: {
    label: 'Accompagné(e)',
    steps: [
      'Tu choisis une seule voie, adaptée à ton profil, dès le premier mois',
      'Tu apprends seulement les outils IA dont ton projet a besoin',
      'Tu avances avec un plan chaque semaine, et quelqu’un qui le suit',
      'Ton offre et ton prix sont travaillés avec toi, jusqu’à la première vente',
    ],
  },
}

export type Path = { id: 'contenu' | 'produits' | 'freelance'; name: string; pitch: string; examples: string[]; forWho: string }

export const PATHS = {
  title: 'Trois voies possibles. Tu en choisis une.',
  intro:
    'Pas d’agence, pas de grandes entreprises à démarcher. On choisit ensemble la voie qui colle à ton profil, à ton temps et à ton objectif.',
  items: [
    {
      id: 'contenu',
      name: 'Créer du contenu',
      pitch: 'Une chaîne ou un compte qui se développe, puis qui se monétise.',
      examples: ['Chaîne YouTube sans montrer ton visage', 'Vidéos courtes et documentaires créés avec l’IA', 'Revenus publicitaires, partenariats, affiliation'],
      forWho: 'Si tu aimes raconter, expliquer ou divertir.',
    },
    {
      id: 'produits',
      name: 'Vendre des produits numériques',
      pitch: 'Un produit créé une fois, vendu autant de fois que tu veux.',
      examples: ['Guides et e-books', 'Modèles et outils prêts à l’emploi', 'Mini-formations sur ce que tu sais faire'],
      forWho: 'Si tu as un savoir-faire à transmettre.',
    },
    {
      id: 'freelance',
      name: 'Proposer un service en freelance',
      pitch: 'Ton savoir-faire, multiplié par l’IA, vendu à l’unité.',
      examples: ['Montage vidéo avec l’IA', 'Visuels et contenus pour les réseaux', 'Sites simples pour des particuliers et des créateurs'],
      forWho: 'Si tu veux tes premiers euros le plus vite possible.',
    },
  ] satisfies Path[],
}

export const SIX_MONTHS = {
  title: 'Tes 6 mois, étape par étape.',
  intro: 'Chaque mois a un objectif clair. Tu sais toujours où tu en es, et ce qui vient ensuite.',
  steps: [
    { month: 'Mois 1', title: 'Choisir', text: 'Ta voie, ta cible et ton offre sont décidées. Ta feuille de route est écrite.' },
    { month: 'Mois 2', title: 'Construire', text: 'Tes outils IA sont en place, ta page ou ta chaîne est en ligne.' },
    { month: 'Mois 3', title: 'Lancer', text: 'Tes premiers contenus sont publiés et ta première offre est en vente.' },
    { month: 'Mois 4', title: 'Vendre', text: 'Tu vas chercher tes premières ventes et tu vois ce qui marche.' },
    { month: 'Mois 5', title: 'Automatiser', text: 'L’IA prend le travail répétitif, pour que tu tiennes le rythme.' },
    { month: 'Mois 6', title: 'Installer', text: 'Ton rythme est tenu, et ton plan pour la suite est prêt.' },
  ],
}

export const INCLUDED = {
  title: 'Tu n’avances jamais seul(e).',
  circles: [
    { title: 'Toi et ton projet', text: 'Ta voie, ton offre, ton rythme. Tout part de ta situation.' },
    { title: 'Gamaliel, ton coach', text: 'Des appels individuels réguliers pour décider, débloquer et avancer.' },
    { title: 'Le Club IA', text: 'Les lives, les replays et les membres qui avancent en même temps que toi.' },
  ],
  listTitle: 'Ce qui est inclus',
  items: [
    'Un appel de lancement et ta feuille de route personnelle',
    'Des appels individuels réguliers avec Gamaliel pendant 6 mois',
    'L’accès complet au Club IA : parcours de formation, lives chaque semaine, replays et communauté',
    'La correction de ton travail : ton offre, ta page, tes contenus',
    'Des modèles prêts à l’emploi : offre, page de vente, messages, prompts',
  ],
}

export const FIT = {
  title: 'Est-ce pour toi ?',
  yes: {
    label: 'C’est pour toi si',
    items: [
      'Tu veux un revenu en plus de ton activité actuelle',
      'Tu peux dégager au moins 5 heures par semaine',
      'Tu es prêt(e) à être suivi(e) et à passer à l’action',
      'Tu pars de zéro, ou tu as déjà testé sans résultat',
    ],
  },
  no: {
    label: 'Ce n’est pas pour toi si',
    items: [
      'Tu cherches de l’argent rapide sans effort',
      'Tu veux monter une agence IA pour les entreprises',
      'Tu n’as aucun temps à y consacrer en ce moment',
      'Tu veux seulement regarder des vidéos, sans être accompagné(e)',
    ],
  },
}

export const ABOUT = {
  title: 'Qui va t’accompagner.',
  name: 'Gamaliel Tankeu',
  role: 'Fondateur du Club IA',
  photo: '/founders/gamaliel.jpg',
  paragraphs: [
    "Je crée du contenu sur l'IA et j'ai fondé le Club IA, l'école IA francophone. Chaque jour, j'aide des salariés, des indépendants et des étudiants à se servir de l'IA pour de vrai.",
    'Avec cet accompagnement, je te suis personnellement pendant 6 mois : on choisit ta voie, on construit ton offre, et on avance chaque semaine jusqu’à tes premières ventes.',
  ],
}

export const ADMISSION = {
  title: 'Comment on démarre.',
  steps: [
    { title: 'Tu réserves', text: 'Tu choisis un créneau et tu réponds à quelques questions sur ta situation.' },
    { title: 'On s’appelle', text: '45 minutes en visio, gratuites, pour comprendre ton cas.' },
    { title: 'On décide ensemble', text: 'Si ce n’est pas le bon moment pour toi, je te le dis honnêtement.' },
    { title: 'Tu démarres', text: 'Ton appel de lancement, ta feuille de route, et c’est parti.' },
  ],
}

export const FAQ = [
  {
    q: 'Je pars de zéro. C’est pour moi ?',
    a: 'Oui. On commence par les bases de l’IA dont ton projet a besoin, pas plus. Ce qui compte, c’est ton temps et ta motivation, pas ton niveau de départ.',
  },
  {
    q: 'Je suis salarié(e). Je peux le faire à côté ?',
    a: 'Oui, c’est fait pour ça. L’accompagnement est pensé pour avancer à côté d’un emploi, avec un plan adapté au temps que tu as vraiment.',
  },
  {
    q: 'Combien de temps faut-il par semaine ?',
    a: 'Compte au moins 5 heures par semaine. Moins que ça, le projet avance trop lentement pour garder la motivation.',
  },
  {
    q: 'Faut-il savoir coder ?',
    a: 'Non. Tous les outils utilisés s’emploient sans écrire une ligne de code.',
  },
  {
    q: 'Est-ce que je vais apprendre à monter une agence IA ?',
    a: 'Non. L’objectif est de lancer ton propre business en ligne grâce à l’IA : du contenu, des produits numériques ou un service en freelance.',
  },
  {
    q: 'Quand vais-je gagner mes premiers euros ?',
    a: 'Ça dépend de ta voie, de ton temps et de ton point de départ. Je ne te promettrai pas de chiffre : on en parle franchement pendant l’appel, à partir de ta situation.',
  },
  {
    q: 'Combien coûte l’accompagnement ?',
    a: 'Le prix est indiqué au moment de réserver ton appel, et on en parle pendant l’échange. Tu décides ensuite, sans pression.',
  },
  {
    q: 'Je peux m’inscrire directement ?',
    a: 'Non. On passe d’abord par l’appel découverte, pour vérifier ensemble que c’est le bon moment pour toi.',
  },
]
