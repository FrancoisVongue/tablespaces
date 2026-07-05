import { useDatabase } from '../../database'
import { projections } from '../../database/schema'
import { eq } from 'drizzle-orm'
import { requireEditor } from '../../utils/requireAdmin'

export default defineEventHandler(async (event) => {
  await requireEditor(event)
  const id = getRouterParam(event, 'id')!
  await useDatabase().delete(projections).where(eq(projections.id, id))
  return { ok: true }
})
