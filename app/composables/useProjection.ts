import type { Projection } from '~/types/tablespace'

/**
 * Loads a projection by slug from the DB API.
 * Phase 1: SQLite via Nitro server routes.
 * Phase 3: swap base URL or add edge caching — zero component changes.
 */
export function useProjection(slug: string) {
  return useAsyncData<Projection>(`map:${slug}`, async () => {
    // Load all maps, find by slug (slug is unique)
    const maps = await $fetch<{ id: string; slug: string }[]>('/api/projections')
    const found = maps.find(m => m.slug === slug)
    if (!found) throw createError({ statusCode: 404, message: `Map "${slug}" not found` })

    const data = await $fetch<Record<string, unknown>>(`/api/projections/${found.id}`)

    // Transform DB shape → Projection type used by viewer
    const cells: Record<string, { names: string[]; meta: string; tags_emitted: string[] }> = {}
    for (const [key, cell] of Object.entries(data.cells as Record<string, { names: string[]; meta: string; tagsEmitted: string[]; pageId: string | null }>)) {
      cells[key] = {
        names: cell.names,
        meta: cell.meta,
        tags_emitted: cell.tagsEmitted,
      }
    }

    return {
      id:          data.id as string,
      title:       data.title as string,
      description: data.description as string,
      tags:        data.tags as string[],
      rowAxis:     data.rowAxis as Projection['rowAxis'],
      colAxis:     data.colAxis as Projection['colAxis'],
      cells,
    } as Projection
  })
}

/**
 * Loads tag-based alternative continuations for a cell.
 * These are projections that match the cell's emitted tags — the federation layer.
 */
export function useContinuations(tags: Ref<string[]>, excludeId: string) {
  return useAsyncData(
    () => `continuations:${tags.value.join(',')}`,
    () => {
      if (!tags.value.length) return Promise.resolve([])
      return $fetch<{ id: string; slug: string; title: string; tags: string[] }[]>('/api/continuations/search', {
        query: { tags: tags.value.join(','), exclude: excludeId },
      })
    },
    { watch: [tags] },
  )
}
