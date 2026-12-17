/**
 * Textes de la page « Le Club IA pour les entreprises » (/entreprises).
 * Règles : aucun prix, aucun témoignage ni chiffre client inventé.
 * Une seule porte d'entrée : le diagnostic IA offert de 45 minutes.
 */

export const BOOKING = {
  /**
   * Lien Calendly du rendez-vous « Diagnostic IA offert » (45 min, questions de
   * qualification réglées dans Calendly). Vide = la section propose WhatsApp.
   */
  calendlyLink: 'https://calendly.com/gamalielkelman/diagnostic-ia',
  /** Durée de l'appel affichée partout sur la page. */
  duration: '45 min',
  ctaLabel: 'Réserver mon diagnostic offert',
  ctaShort: 'Diagnostic offert',
}

export const ENT_HERO = {
  eyebrow: 'Le Club IA pour les entreprises',
  title: "Faites travailler l'IA",
  titleAccent: 'pour votre entreprise.',
  subtitle:
    "Automatisations, applications IA sur mesure, sites internet : nous construisons les outils qui rendent des heures à vos équipes. Tout commence par un diagnostic offert, en visio, avec Gamaliel.",
  reassurance: ['Appel de 45 min en visio', 'Sans engagement', 'En français'],
  ticket: {
    label: 'Diagnostic IA offert',
    takeaways: [
      'Les 3 tâches à confier à l’IA en premier',
      'Les outils adaptés à votre entreprise',
      'La marche à suivre, étape par étape',
    ],
  },
}

export const PAINS = {
  title: 'Vos équipes passent des heures sur des tâches qu’une IA ferait en minutes.',
  intro:
    'Ce temps perdu ne se voit pas dans les comptes, mais il coûte cher : moins de clients rappelés, des devis qui traînent, des équipes fatiguées.',
  items: [
    { title: 'Recopier', text: 'Les mêmes informations d’un mail vers un tableur, puis vers le logiciel de facturation.' },
    { title: 'Relancer', text: 'Les devis sans réponse, les factures impayées, les prospects oubliés.' },
    { title: 'Répondre', text: 'Aux mêmes questions de clients, sur WhatsApp, par mail et au téléphone.' },
    { title: 'Préparer', text: 'Les rapports de la semaine, les comptes rendus de réunion, les présentations.' },
    { title: 'Trier', text: 'Les candidatures, les demandes entrantes, les documents à classer.' },
    { title: 'Chercher', text: 'La bonne procédure, le bon contrat, le bon prix, perdus dans les dossiers.' },
  ],
}

export type Offer = {
  id: string
  name: string
  pitch: string
  forWho: string
  deliverables: string[]
  timing: string
}

export const OFFERS = {
  title: 'Ce que nous construisons pour vous.',
  intro:
    'Chaque projet part de vos outils et de vos habitudes. Le diagnostic sert à choisir celui qui vous fera gagner le plus de temps, le plus vite.',
  items: [
    {
      id: 'automatisations',
      name: 'Automatisations IA',
      pitch: 'Vos tâches répétitives tournent toutes seules, branchées sur vos outils.',
      forWho: 'Les équipes qui perdent du temps sur les relances, la saisie, les mails et les rapports.',
      deliverables: [
        'Une à trois automatisations sur vos outils (mail, tableur, CRM, WhatsApp…)',
        'Une vidéo de prise en main pour votre équipe',
        '30 jours de suivi après la mise en service',
      ],
      timing: 'En service en 1 à 2 semaines',
    },
    {
      id: 'application',
      name: 'Application IA sur mesure',
      pitch: 'Un outil à votre nom, pensé pour un besoin précis de votre activité.',
      forWho: 'Les entreprises qui ont un besoin que les outils du marché couvrent mal.',
      deliverables: [
        'Assistant qui répond à partir de vos documents, outil de devis, tri de candidatures, chatbot client…',
        'Le code, les comptes et les données vous appartiennent',
        'La formation de l’équipe qui va l’utiliser',
      ],
      timing: 'Livrée en 3 à 6 semaines',
    },
    {
      id: 'site',
      name: 'Site internet avec IA',
      pitch: 'Un site clair et rapide, qui présente votre offre et prend les demandes à votre place.',
      forWho: 'Les entreprises sans site, ou avec un site qui ne rapporte aucun contact.',
      deliverables: [
        'Un site vitrine de quelques pages, rédigé et mis en ligne',
        'Prise de rendez-vous ou formulaire de contact',
        'Un assistant IA qui répond aux visiteurs, en option',
      ],
      timing: 'En ligne en 2 à 3 semaines',
    },
    {
      id: 'formation',
      name: 'Formation des équipes',
      pitch: 'Vos collaborateurs apprennent à se servir de l’IA sur leurs propres dossiers.',
      forWho: 'Les dirigeants qui veulent que toute l’équipe s’y mette, pas seulement un expert.',
      deliverables: [
        'Un atelier pratique, en visio ou sur place',
        'Des exercices sur vos vrais documents et vos vrais outils',
        'Un accès au Club IA pour continuer à progresser',
      ],
      timing: 'Une séance, ou un cycle de plusieurs ateliers',
    },
  ] satisfies Offer[],
}

export const EXAMPLE = {
  title: 'Exemple : une demande de devis.',
  note: 'Exemple pour illustrer la démarche. Chaque projet est construit sur vos propres outils.',
  before: {
    label: 'Aujourd’hui',
    steps: [
      'Le client écrit sur WhatsApp ou par mail',
      'Quelqu’un recopie sa demande dans un tableur',
      'Le devis est calculé et rédigé à la main',
      'La relance est oubliée une fois sur deux',
    ],
  },
  after: {
    label: 'Avec l’IA',
    steps: [
      'L’IA lit la demande dès qu’elle arrive',
      'Elle prépare le devis dans votre modèle, avec vos prix',
      'Vous relisez et envoyez en un clic',
      'La relance part toute seule si le client ne répond pas',
    ],
  },
}

export const METHOD = {
  title: 'Comment nous travaillons.',
  intro: 'Quatre étapes, un seul interlocuteur. Vous savez à tout moment où en est votre projet.',
  steps: [
    {
      title: 'Diagnostic offert',
      text: 'Un appel de 45 minutes pour comprendre votre activité et repérer ce que l’IA peut prendre en charge.',
    },
    {
      title: 'Proposition sous 48 h',
      text: 'Vous recevez une proposition écrite : ce que nous construisons, en combien de temps, et le prix. Sans engagement.',
    },
    {
      title: 'Construction',
      text: 'Nous construisons sur vos outils, avec un point régulier pour vous montrer l’avancement et ajuster.',
    },
    {
      title: 'Formation et suivi',
      text: 'Votre équipe apprend à s’en servir. Nous restons disponibles 30 jours après la mise en service.',
    },
  ],
}

export const COMMITMENTS = {
  title: 'Nos engagements.',
  items: [
    { title: 'Vos données restent chez vous', text: 'Nous travaillons sur vos comptes et vos outils. Rien n’est revendu ni réutilisé.' },
    { title: 'Ce que nous construisons vous appartient', text: 'Code, accès, automatisations : tout est à votre nom à la livraison.' },
    { title: 'Pas de jargon', text: 'Nous expliquons chaque choix simplement, pour que vous gardiez la main.' },
    { title: 'Une équipe formée, pas seulement un outil', text: 'Un outil que personne n’utilise ne sert à rien. La formation fait partie du projet.' },
  ],
}

export const ABOUT = {
  title: 'Qui va vous accompagner.',
  name: 'Gamaliel Tankeu',
  role: 'Fondateur du Club IA',
  photo: '/founders/gamaliel.jpg',
  paragraphs: [
    "Je crée du contenu sur l'IA et j'ai fondé le Club IA, l'école IA francophone. Chaque jour, j'aide des entrepreneurs et des salariés à se servir de l'IA dans leur travail.",
    "Avec ce service, je mets la même méthode au service des entreprises : partir de vos vrais problèmes, construire des outils simples, et former vos équipes pour qu'elles s'en servent vraiment.",
  ],
}

export const ENT_FAQ = [
  {
    q: 'Le diagnostic est-il vraiment gratuit ?',
    a: 'Oui. L’appel dure 45 minutes, il est offert et sans engagement. Vous repartez avec des pistes concrètes, même si nous ne travaillons pas ensemble ensuite.',
  },
  {
    q: 'Combien coûte un projet ?',
    a: 'Cela dépend de ce que nous construisons. Après le diagnostic, vous recevez sous 48 h une proposition écrite avec le prix, les délais et ce qui est livré. Vous décidez ensuite, sans pression.',
  },
  {
    q: 'Faut-il des compétences techniques dans mon équipe ?',
    a: 'Non. Nous construisons, installons et formons. Votre équipe a seulement besoin de savoir se servir de ses outils actuels.',
  },
  {
    q: 'Faut-il changer nos outils ?',
    a: 'Le plus souvent, non. Nous partons de ce que vous utilisez déjà (mail, tableur, WhatsApp, logiciel de gestion) et nous y branchons l’IA.',
  },
  {
    q: 'Que deviennent nos données ?',
    a: 'Elles restent sur vos comptes. Nous choisissons avec vous des outils dont les conditions vous conviennent, et rien n’est réutilisé ailleurs.',
  },
  {
    q: 'Travaillez-vous à distance ?',
    a: 'Oui. Tout se fait en visio et en français, quel que soit votre pays. Les ateliers de formation peuvent aussi se faire sur place selon votre ville.',
  },
  {
    q: 'Quelles entreprises accompagnez-vous ?',
    a: 'Des indépendants, des TPE et des PME de tous les secteurs : commerce, services, immobilier, éducation, logistique… Le diagnostic sert justement à vérifier que nous pouvons vous aider.',
  },
]
