// Le Club IA — Edge Function "submit-diagnostic"
// Reçoit les réponses au diagnostic, calcule le score de sérieux, persiste dans la DB,
// et envoie les emails de notification et de récapitulatif via Resend.

import { serve } from 'https://deno.land/std@0.224.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4'
import { getCorsHeaders, handleCorsPreflight } from '../_shared/cors.ts'

// (API Emails supprimée)

interface DiagnosticSubmission {
  prenom: string
  nom: string
  email: string
  telephone: string
  pays: string
  experience: string
  motivation: string
  temps: string
  budget: string
  autonomie: string
  projet_type: string
}

serve(async (req: Request) => {
  const preflight = handleCorsPreflight(req)
  if (preflight) return preflight
  const corsHeaders = getCorsHeaders(req)

  const jsonResponse = (status: number, body: unknown): Response =>
    new Response(JSON.stringify(body), {
      status,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })

  if (req.method !== 'POST') {
    return jsonResponse(405, { ok: false, error: 'Méthode non autorisée.' })
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? ''
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''

  if (!supabaseUrl || !serviceKey) {
    console.error('[submit-diagnostic] Variables d\'environnement manquantes')
    return jsonResponse(500, { ok: false, error: 'Configuration serveur incomplète.' })
  }

  let body: DiagnosticSubmission
  try {
    body = (await req.json()) as DiagnosticSubmission
  } catch {
    return jsonResponse(400, { ok: false, error: 'JSON invalide.' })
  }

  const {
    prenom,
    nom,
    email,
    telephone,
    pays,
    experience,
    motivation,
    temps,
    budget,
    autonomie,
    projet_type,
  } = body

  if (!prenom || !nom || !email || !telephone || !pays) {
    return jsonResponse(400, { ok: false, error: 'Informations de contact requises.' })
  }

  // 1. Calcul du Score de Sérieux (Max 20 points)
  let score = 0

  // Expérience business (Max 4 pts)
  if (experience.includes('business actif')) score += 4
  else if (experience.includes('freelance ou salarié')) score += 3
  else if (experience.includes('déjà essayé')) score += 3
  else score += 1 // Je pars de zéro

  // Motivation principale (Max 4 pts)
  if (motivation.includes('revenus durables') || motivation.includes('liberté')) score += 4
  else if (motivation.includes('Accélération') || motivation.includes('gagner du temps')) score += 3
  else if (motivation.includes('curiosité')) score += 2
  else score += 0 // Argent rapide sans effort (red flag)

  // Temps disponible (Max 4 pts)
  if (temps.includes('Plus de 20 heures') || temps.includes('Plus de 15 heures')) score += 4
  else if (temps.includes('10 à 20 heures') || temps.includes('5 à 15 heures')) score += 3
  else if (temps.includes('5 à 10 heures')) score += 2
  else score += 0 // Moins de 5 heures

  // Budget (Max 4 pts)
  if (budget.includes('Plus de 3 000') || budget.includes('3 000')) score += 4
  else if (budget.includes('1 500 à 3 000')) score += 3
  else if (budget.includes('500 à 1 500')) score += 2
  else score += 0 // Moins de 500 €

  // Autonomie / Mentorat face au blocage (Max 4 pts)
  if (autonomie.includes('mentor') || autonomie.includes('guider')) score += 4
  else if (autonomie.includes('chercher') || autonomie.includes('seul')) score += 3
  else score += 0 // Abandonne / découragement

  // 2. Détection pays occidental
  const pLower = pays.toLowerCase()
  const hasWesternName =
    pLower.includes('france') ||
    pLower.includes('canada') ||
    pLower.includes('belgi') ||
    pLower.includes('suiss') ||
    pLower.includes('luxem') ||
    pLower.includes('monaco') ||
    pLower.includes('andorr') ||
    pLower.includes('europe') ||
    pLower.includes('états-unis') ||
    pLower.includes('usa') ||
    pLower.includes('united states')

  const telClean = telephone.replace(/\s+/g, '')
  const hasWesternTel =
    telClean.startsWith('+33') || // France
    telClean.startsWith('+32') || // Belgique
    telClean.startsWith('+41') || // Suisse
    telClean.startsWith('+1') ||  // Canada / USA
    telClean.startsWith('+352') || // Luxembourg
    telClean.startsWith('0033') ||
    telClean.startsWith('0032') ||
    telClean.startsWith('0041') ||
    telClean.startsWith('001') ||
    telClean.startsWith('00352') ||
    (telClean.startsWith('06') && telClean.length === 10) || // Mobile France
    (telClean.startsWith('07') && telClean.length === 10) || // Mobile France
    (telClean.startsWith('01') && telClean.length === 10) ||
    (telClean.startsWith('02') && telClean.length === 10) ||
    (telClean.startsWith('03') && telClean.length === 10) ||
    (telClean.startsWith('04') && telClean.length === 10) ||
    (telClean.startsWith('05') && telClean.length === 10)

  const isWestern = hasWesternName || hasWesternTel

  // 3. Critères de qualification cible
  const isBudgetValid = !budget.includes('Moins de 500')
  const isQualified = score >= 12 && isWestern && isBudgetValid

  // 4. Libellé du profil
  let profileTitle = 'À développer'
  let profileColor = '#EF4444' // rouge
  let evaluation = ''
  let recs: string[] = []

  if (score >= 16) {
    profileTitle = 'Elite / Excellent'
    profileColor = '#10B981' // émeraude
    evaluation = 'Votre profil est exceptionnel. Vous disposez de toutes les clés (motivation élevée, autonomie technique, temps et budget adaptés) pour réussir le lancement de votre business avec l\'IA. C\'est le moment parfait pour vous lancer avec une structure professionnelle.'
    recs = [
      'Validez votre idée de positionnement en profitant de notre accompagnement sur-mesure.',
      'Implémentez rapidement vos premiers agents IA pour automatiser 80% de vos tâches répétitives.',
      'Lancez une stratégie d\'acquisition organique ciblée à forte valeur ajoutée.'
    ]
  } else if (score >= 12) {
    profileTitle = 'Très Bon / Qualifié'
    profileColor = '#3B82F6' // bleu
    evaluation = 'Votre profil est très prometteur. Vous avez la motivation requise et êtes prêt à vous investir sérieusement. Il vous manque cependant un plan d\'action structuré pas à pas pour éviter de vous disperser et maximiser votre rentabilité.'
    recs = [
      'Structurez une offre de service claire et testez-la auprès d\'un échantillon de clients cibles.',
      'Formez-vous aux bases des prompts avancés et aux workflows automatiques (n8n/Make).',
      'Établissez un planning de travail hebdomadaire régulier d\'au moins 10 heures.'
    ]
  } else {
    profileTitle = 'Débutant / À consolider'
    profileColor = '#F59E0B' // ambre / orange
    evaluation = 'Votre profil montre un intérêt certain pour le business et l\'IA, mais vous avez besoin de consolider vos bases et de valider votre discipline personnelle avant de vous engager dans un accompagnement premium. Commencer par des ressources communautaires est la meilleure option.'
    recs = [
      'Rejoignez la communauté "Le Club IA" pour échanger avec d\'autres membres et vous inspirer de leurs projets.',
      'Suivez les formations de base offertes pour comprendre le potentiel des outils IA.',
      'Prenez le temps d\'économiser ou de libérer du temps pour vos futurs projets entrepreneuriaux.'
    ]
  }

  // 5. Enregistrement dans la base de données
  const sb = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false },
  })

  const { error: dbError } = await sb.from('accompagnement_candidatures').insert([
    {
      nom: nom.trim(),
      prenom: prenom.trim(),
      email: email.trim().toLowerCase(),
      telephone: telephone.trim(),
      pays: pays.trim(),
      projet_type: projet_type || 'Non défini',
      projet_ia: motivation || 'Non défini',
      projet_raison: autonomie || 'Non défini',
      projet_blocage: experience || 'Non défini',
      deja_essaie: experience.includes('déjà essayé') || experience.includes('business actif'),
      deja_essaie_details: experience,
      statut_actuel: experience,
      heures_semaine: temps,
      objectif_12m: 'Lancer un business rentable grâce à l\'IA',
      pret_investir: isBudgetValid ? 'Oui' : 'Non',
      budget: budget,
      candidat_raison: `Score: ${score}/20, Pays: ${pays}, Téléphone: ${telephone}`,
      status: isQualified ? 'Qualifié' : 'Nouveau',
      score: score,
      qualified: isQualified,
      is_western: isWestern,
      notes: `Diagnostic automatique : Score = ${score}/20. Pays Occidental = ${isWestern ? 'Oui' : 'Non'}. Qualifié = ${isQualified ? 'Oui' : 'Non'}.`
    }
  ])

  if (dbError) {
    console.error('[submit-diagnostic] Erreur insertion base de données:', dbError)
  }

  // 6. Envoi des emails (Désactivé)
  console.log(`[submit-diagnostic] Emails désactivés pour ${email}`);

  return jsonResponse(200, {
    ok: true,
    score,
    qualified: isQualified,
    isWestern,
    profileTitle,
    profileColor,
    evaluation,
    recommendations: recs,
  })
})
