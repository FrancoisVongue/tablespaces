import { useDatabase } from '../../database'
import { pages, users } from '../../database/schema'
import { eq, and, or, ilike, desc, sql } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const { q, status, limit = '40', offset = '0' } = getQuery(event) as Record<string, string>
  const db = useDatabase()

  const conditions = []
  if (status && status !== 'all') {
    conditions.push(eq(pages.status, status))
  }
  else if (!status) {
    conditions.push(eq(pages.status, 'published'))
  }

  if (q) {
    conditions.push(or(
      ilike(pages.title, `%${q}%`),
      ilike(pages.prose, `%${q}%`),
      sql`${pages.tags}::text ILIKE ${'%' + q + '%'}`,
    ))
  }

  const rows = await db
    .select({
      id:          pages.id,
      slug:        pages.slug,
      title:       pages.title,
      tags:        pages.tags,
      status:      pages.status,
      projectionId: pages.projectionId,
      authorName:  users.name,
      updatedAt:   pages.updatedAt,
    })
    .from(pages)
    .leftJoin(users, eq(pages.authorId, users.id))
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(pages.updatedAt))
    .limit(Number(limit))
    .offset(Number(offset))

  return rows.map(r => ({
    ...r,
    tags: JSON.parse(r.tags ?? '[]'),
  }))
})
