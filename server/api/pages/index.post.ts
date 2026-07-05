import { useDatabase } from '../../database'
import { pages } from '../../database/schema'
import { requireEditor } from '../../utils/requireAdmin'
import { randomUUID } from 'node:crypto'

export default defineEventHandler(async (event) => {
  const user = await requireEditor(event)
  const body = await readBody(event)
  const { title, slug, prose, tags, projectionId, status } = body

  if (!title || !slug) {
    throw createError({ statusCode: 400, message: 'title and slug are required' })
  }

  const db = useDatabase()
  const id = randomUUID()

  await useDatabase().insert(pages).values({
    id,
    slug:         slug.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''),
    authorId:     user.id,
    title,
    prose:        prose ?? '',
    tags:         JSON.stringify(tags ?? []),
    projectionId: projectionId ?? null,
    status:       status ?? 'draft',
  })

  return { id }
})
