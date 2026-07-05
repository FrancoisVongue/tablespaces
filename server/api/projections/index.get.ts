import { useDatabase } from '../../database'
import { projections } from '../../database/schema'
import { desc } from 'drizzle-orm'

export default defineEventHandler(async () => {
  const db = useDatabase()
  const rows = await db.select({
    id: projections.id,
    slug: projections.slug,
    title: projections.title,
    description: projections.description,
    status: projections.status,
    tags: projections.tags,
    createdAt: projections.createdAt,
    updatedAt: projections.updatedAt,
  }).from(projections).orderBy(desc(projections.updatedAt))

  return rows.map(r => ({ ...r, tags: JSON.parse(r.tags as string) }))
})
