import { useDatabase } from '../database'
import { pages, projections } from '../database/schema'
import { eq, and, or, ilike, desc, sql } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const { q, limit = '20' } = getQuery(event) as Record<string, string>
  if (!q || q.trim().length < 2) return { pages: [], tables: [] }

  const term = q.trim()
  const db = useDatabase()

  const [matchedPages, matchedTables] = await Promise.all([
    db.select({
      id:    pages.id,
      slug:  pages.slug,
      title: pages.title,
      tags:  pages.tags,
      prose: sql<string>`LEFT(${pages.prose}, 200)`,
    })
      .from(pages)
      .where(and(
        eq(pages.status, 'published'),
        or(
          ilike(pages.title, `%${term}%`),
          ilike(pages.prose, `%${term}%`),
          sql`${pages.tags}::text ILIKE ${'%' + term + '%'}`,
        ),
      ))
      .orderBy(desc(pages.updatedAt))
      .limit(Number(limit)),

    db.select({
      id:          projections.id,
      slug:        projections.slug,
      title:       projections.title,
      description: projections.description,
      tags:        projections.tags,
    })
      .from(projections)
      .where(and(
        eq(projections.status, 'published'),
        or(
          ilike(projections.title, `%${term}%`),
          ilike(projections.description, `%${term}%`),
          sql`${projections.tags}::text ILIKE ${'%' + term + '%'}`,
        ),
      ))
      .orderBy(desc(projections.updatedAt))
      .limit(Number(limit)),
  ])

  return {
    pages:  matchedPages.map(p => ({ ...p, tags: JSON.parse(p.tags ?? '[]') })),
    tables: matchedTables.map(t => ({ ...t, tags: JSON.parse(t.tags ?? '[]') })),
  }
})
