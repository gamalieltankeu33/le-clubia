import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/stores/auth-store'
import type { FormationCardData } from '@/components/formations/formation-card'

interface CatalogRow extends FormationCardData {
  total_chapters: number
  completed_chapters: number
}

/** Programmes publiés avec la progression du compte (RPC get_formations_with_progress). */
export async function fetchCatalog(): Promise<FormationCardData[]> {
  // @ts-expect-error - RPC custom non typée dans Database['public']['Functions']
  const { data, error } = await supabase.rpc('get_formations_with_progress')
  if (error) throw error
  return ((data ?? []) as CatalogRow[]).map((row) => ({
    ...row,
    chapter_count: row.total_chapters,
    completed_count: row.completed_chapters,
  }))
}

/** Même clé de cache que l'ancien catalogue : un seul appel partagé. */
export function useCatalog() {
  const userId = useAuthStore((s) => s.user?.id)
  return useQuery({
    queryKey: ['formations', 'catalog', userId ?? 'anon'],
    queryFn: fetchCatalog,
    staleTime: 5 * 60 * 1000,
  })
}
