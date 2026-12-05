// Questionnaire d'inscription : options partagées (onboarding, compte).
// Questionnaire léger : les réponses vont dans profiles (ai_level,
// learning_goal, heard_from) pour que le back-office analyse les besoins.
export const AI_LEVELS = [
  'Je débute complètement',
  "J'utilise ChatGPT de temps en temps",
  "J'utilise l'IA chaque semaine",
  "L'IA fait partie de mon travail",
] as const

export const LEARNING_GOALS = [
  'Gagner du temps au travail',
  'Lancer un business avec l\'IA',
  'Créer du contenu',
  'Trouver un emploi ou changer de métier',
  'Proposer mes services en freelance',
  'Comprendre et rester à jour',
] as const

export const HEARD_FROM = [
  'Instagram',
  'TikTok',
  'YouTube',
  'Facebook',
  'WhatsApp',
  'LinkedIn',
  'Un ami ou un collègue',
  'Recherche Google',
  'Autre',
] as const

