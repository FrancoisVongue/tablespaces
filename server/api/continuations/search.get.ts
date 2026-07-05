import { useDatabase } from '../../database'
import { projections } from '../../database/schema'
import { eq, ne } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const tags = String(query.tags ?? '').split(',').map(t => t.trim()).filter(Boolean)
  const excludeId = query.exclude as string | undefined
  const q = query.q as string | undefined

  const db = useDatabase()
  const all = await db.select({
    id:          projections.id,
    slug:        projections.slug,
    title:       projections.title,
    description: projections.description,
    status:      projections.status,
    tags:        projections.tags,
  }).from(projections).where(eq(projections.status, 'published'))

  return all
    .filter(p => excludeId ? p.id !== excludeId : true)
    .filter(p => {
      const pTags: string[] = JSON.parse(p.tags as string)
      // Matches if any of the search tags appear in projection's tags
      if (tags.length > 0 && !tags.some(t => pTags.includes(t))) return false
      if (q && !p.title.toLowerCase().includes(q.toLowerCase())) return false
      return true
    })
    .map(p => ({ ...p, tags: JSON.parse(p.tags as string) }))
    .slice(0, 20)
})
