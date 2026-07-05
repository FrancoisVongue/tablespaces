import { useDatabase } from '../../database'
import { pages } from '../../database/schema'
import { requireEditor } from '../../utils/requireAdmin'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  await requireEditor(event)
  const id = getRouterParam(event, 'id')!
  await useDatabase().delete(pages).where(eq(pages.id, id))
  return { ok: true }
})
