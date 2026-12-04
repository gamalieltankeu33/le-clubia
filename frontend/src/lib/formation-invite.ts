import { toast } from 'sonner'
import { supabase } from './supabase'

/**
 * Génère l'URL complète d'invitation à partir du token de formation.
 */
export function getFormationInviteUrl(inviteToken: string): string {
  const origin =
    typeof window !== 'undefined' && window.location.origin
      ? window.location.origin
      : 'https://leclubia.com'
  return `${origin}/invitation/formation/${inviteToken}`
}

/**
 * Copie le lien d'invitation dans le presse-papier et affiche un toast de confirmation.
 */
export async function copyFormationInviteLink(
  inviteToken: string,
  formationTitle?: string,
): Promise<boolean> {
  const url = getFormationInviteUrl(inviteToken)
  try {
    if (navigator?.clipboard?.writeText) {
      await navigator.clipboard.writeText(url)
    } else {
      // Fallback
      const input = document.createElement('input')
      input.value = url
      document.body.appendChild(input)
      input.select()
      document.execCommand('copy')
      document.body.removeChild(input)
    }

    const titleSuffix = formationTitle ? ` pour « ${formationTitle} »` : ''
    toast.success(`Lien d'accès invité copié${titleSuffix} !`, {
      description: 'Envoyez ce lien à votre invité pour lui donner accès.',
      duration: 4000,
    })
    return true
  } catch (err) {
    console.error('Erreur lors de la copie du lien:', err)
    toast.error('Impossible de copier automatiquement le lien.')
    return false
  }
}

/**
 * Régénère le jeton d'invitation d'une formation (action admin).
 */
export async function regenerateFormationInviteToken(
  formationId: string,
): Promise<string> {
  // @ts-expect-error - RPC custom non typée
  const { data, error } = await supabase.rpc('regenerate_formation_invite_token', {
    p_formation_id: formationId,
  })
  if (error) throw error
  return data as string
}
