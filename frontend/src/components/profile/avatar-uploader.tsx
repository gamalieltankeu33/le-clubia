import { useRef, useState } from 'react'
import { Camera, Loader2, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { AvatarDisplay } from '@/components/avatar-display'
import { supabase, ensureFreshSession } from '@/lib/supabase'
import { useAuthStore } from '@/stores/auth-store'
import { compressImage } from '@/lib/compress-image'
import { useConfirm } from '@/hooks/use-confirm'

// Limite côté client AVANT compression. Les images plus grandes sont rejetées.
const MAX_AVATAR_INPUT_MB = 5
// Limite côté Supabase Storage (bucket avatars). Si la photo COMPRESSÉE
// dépasse ça, on bloque avec un message clair plutôt que de laisser
// Supabase renvoyer une erreur cryptique.
const MAX_AVATAR_STORAGE_MB = 2

export function AvatarUploader() {
  const user = useAuthStore((s) => s.user)
  const profile = useAuthStore((s) => s.profile)
  const refreshUserData = useAuthStore((s) => s.refreshUserData)
  const { confirm, ConfirmDialog } = useConfirm()

  const [phase, setPhase] = useState<
    'idle' | 'compressing' | 'uploading' | 'removing'
  >('idle')
  const inputRef = useRef<HTMLInputElement>(null)
  const busy = phase !== 'idle'

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file || !user) return

    // Garde-fou Safari iOS : certains pickers renvoient un File de
    // taille 0 (bug connu) → on rejette avec un message clair.
    if (file.size === 0) {
      toast.error('Cette photo est vide. Réessaie avec une autre image.')
      e.target.value = ''
      return
    }

    // HEIC/HEIF (photos iPhone/iCloud) : Safari sur Mac ne convertit pas
    // ce format de manière fiable côté navigateur, et le bucket avatars
    // n'accepte que JPG/PNG/WebP. On rejette en amont avec un message
    // précis au lieu d'un échec d'upload générique en silence.
    const isHeic =
      /image\/hei[cf]/i.test(file.type) || /\.hei[cf]$/i.test(file.name)
    if (isHeic) {
      toast.error(
        "Format HEIC (iPhone) non supporté. Dans Photos → Fichier → Exporter → choisis JPG ou PNG, puis réessaie.",
        { duration: 8000 },
      )
      e.target.value = ''
      return
    }

    if (file.size > MAX_AVATAR_INPUT_MB * 1024 * 1024) {
      toast.error(
        'Cette image est trop grande. Essaie une photo plus petite (max 5 Mo) ou utilise un format plus léger.',
      )
      e.target.value = ''
      return
    }
    setPhase('compressing')
    try {
      // Compresse à 800x800 max, JPEG quality 0.85
      const compressed = await compressImage(file, {
        maxWidthOrHeight: 800,
        maxSizeMB: 0.5,
        initialQuality: 0.85,
      })

      // Sécurité : si après compression on est encore au-dessus de la limite
      // côté Supabase Storage, on stoppe avec un message clair.
      if (compressed.size > MAX_AVATAR_STORAGE_MB * 1024 * 1024) {
        toast.error(
          'Image encore trop lourde après compression. Essaie une photo plus petite ou un format JPG.',
        )
        return
      }

      setPhase('uploading')

      // Refresh proactif du JWT AVANT l'upload. Safari notamment a un
      // verrou d'auth-js parfois bloqué en arrière-plan : si on uploade
      // dans cette fenêtre, supabase-js attache un access_token vide →
      // Storage traite la requête en anon → RLS denial avec le message
      // « new row violates row-level security policy ». getSession()
      // acquiert le lock + refresh proprement.
      await ensureFreshSession()
      const { data: sess } = await supabase.auth.getSession()
      if (!sess.session || sess.session.user.id !== user.id) {
        toast.error('Session expirée. Reconnecte-toi puis réessaie.')
        return
      }

      // ⚠️ On NE passe pas par `supabase.storage.upload()` parce que sur
      // ce projet, Storage server ne propage pas le `sub` du JWT vers
      // Postgres au moment de l'INSERT → `auth.uid()` = null → la policy
      // refuse avec « new row violates row-level security policy »
      // alors que le user est bien connecté (vérifié par simulation SQL).
      // On passe donc par l'edge function `upload-avatar` qui valide le
      // JWT côté serveur puis upload avec la service_role (bypass RLS).
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string
      const apiKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string
      const uploadResp = await fetch(
        `${supabaseUrl}/functions/v1/upload-avatar`,
        {
          method: 'POST',
          headers: {
            apikey: apiKey,
            Authorization: `Bearer ${sess.session.access_token}`,
            'Content-Type': 'image/jpeg',
          },
          body: compressed,
        },
      )
      if (!uploadResp.ok) {
        const errBody = await uploadResp.text()
        throw new Error(
          `upload-avatar ${uploadResp.status}: ${errBody.slice(0, 200)}`,
        )
      }
      const uploadJson = (await uploadResp.json()) as {
        ok?: boolean
        url?: string
        error?: string
      }
      if (!uploadJson.ok || !uploadJson.url) {
        throw new Error(uploadJson.error || 'Réponse upload invalide.')
      }
      const cacheBusted = uploadJson.url

      const { error: updErr } = await supabase
        .from('profiles')
        .update({ avatar_url: cacheBusted })
        .eq('id', user.id)
      if (updErr) throw updErr

      await refreshUserData()
      toast.success('Photo mise à jour.')
    } catch (err) {
      console.error(err)
      // Affiche la vraie erreur Storage (taille, mime, etc.) au lieu d'un
      // toast générique : permet de diagnostiquer en un coup d'œil et
      // évite "Upload impossible" muet en cas de fichier rejeté par le
      // bucket (limite 2 Mo / mimes autorisés JPG-PNG-WebP).
      const detail =
        err instanceof Error
          ? err.message
          : typeof err === 'object' && err && 'message' in err
            ? String((err as { message: unknown }).message)
            : ''
      toast.error(
        detail
          ? `Upload impossible : ${detail.slice(0, 140)}`
          : 'Upload impossible. Réessaie.',
        { duration: 7000 },
      )
    } finally {
      setPhase('idle')
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  async function handleRemove() {
    if (!user || !profile?.avatar_url || busy) return
    const ok = await confirm({
      title: 'Supprimer ta photo de profil ?',
      description:
        "Tu pourras toujours en téléverser une nouvelle plus tard. En attendant, tes initiales s'afficheront dans les avatars.",
      confirmLabel: 'Supprimer',
      variant: 'destructive',
    })
    if (!ok) return
    setPhase('removing')
    try {
      // Supprime le fichier dans le bucket (best-effort) puis nettoie le profil
      await supabase.storage
        .from('avatars')
        .remove([`${user.id}/avatar.jpg`])
      const { error } = await supabase
        .from('profiles')
        .update({ avatar_url: null })
        .eq('id', user.id)
      if (error) throw error
      await refreshUserData()
      toast.success('Photo supprimée.')
    } catch (err) {
      console.error(err)
      toast.error('Suppression impossible.')
    } finally {
      setPhase('idle')
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-5">
      <AvatarDisplay
        avatarUrl={profile?.avatar_url}
        firstName={profile?.first_name}
        lastName={profile?.last_name}
        email={user?.email}
        size="xl"
        isVerified={profile?.is_verified ?? false}
      />
      <div className="space-y-1.5">
        <p className="text-sm font-medium">
          {profile?.avatar_url ? 'Ta photo de profil' : 'Pas encore de photo'}
        </p>
        <p className="text-xs text-[var(--muted-foreground)]">
          Format recommandé : JPG ou PNG, max 5 Mo. Compressée automatiquement
          avant l'upload.
        </p>
        <div className="flex flex-wrap gap-2 pt-1">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="hidden"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
          >
            {phase === 'compressing' ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Optimisation de l'image…
              </>
            ) : phase === 'uploading' ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Upload…
              </>
            ) : (
              <>
                <Camera className="h-4 w-4" />
                {profile?.avatar_url ? 'Changer ma photo' : 'Ajouter une photo'}
              </>
            )}
          </Button>
          {profile?.avatar_url && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleRemove}
              disabled={busy}
            >
              {phase === 'removing' ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Trash2 className="h-4 w-4" />
              )}
              Supprimer
            </Button>
          )}
        </div>
      </div>
      <ConfirmDialog />
    </div>
  )
}
