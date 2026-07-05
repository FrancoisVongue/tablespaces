import { useDatabase } from '../../database'
import { cells } from '../../database/schema'
import { eq, and } from 'drizzle-orm'
import { requireEditor } from '../../utils/requireAdmin'
import { randomUUID } from 'node:crypto'

export default defineEventHandler(async (event) => {
  await requireEditor(event)
  const projectionId = getRouterParam(event, 'projectionId')!
  const body = await readBody(event)
  const { rowKey, colKey, names, meta, prose, tagsEmitted, pageId, metricValues } = body

  const db = useDatabase()
  const [existing] = await db
    .select({ id: cells.id })
    .from(cells)
    .where(and(eq(cells.projectionId, projectionId), eq(cells.rowKey, rowKey), eq(cells.colKey, colKey)))

  const payload = {
    projectionId,
    rowKey,
    colKey,
    names:        JSON.stringify(names ?? []),
    meta:         meta ?? '',
    prose:        prose ?? '',
    tagsEmitted:  JSON.stringify(tagsEmitted ?? []),
    pageId:       pageId ?? null,
    metricValues: JSON.stringify(metricValues ?? {}),
    updatedAt:    new Date(),
  }

  if (existing) {
    await db.update(cells).set(payload).where(eq(cells.id, existing.id))
    return { id: existing.id }
  }
  else {
    const id = randomUUID()
    await db.insert(cells).values({ id, ...payload })
    return { id }
  }
})
