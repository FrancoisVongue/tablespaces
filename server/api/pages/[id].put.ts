import { useDatabase } from '../../database'
import { pages } from '../../database/schema'
import { requireEditor } from '../../utils/requireAdmin'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  await requireEditor(event)
  const id = getRouterParam(event, 'id')!
  const body = await readBody(event)

  await useDatabase().update(pages).set({
    title:        body.title,
    slug:         body.slug,
    prose:        body.prose,
    tags:         JSON.stringify(body.tags ?? []),
    projectionId: body.projectionId ?? null,
    status:       body.status,
    updatedAt:    new Date(),
  }).where(eq(pages.id, id))

  return { ok: true }
})
