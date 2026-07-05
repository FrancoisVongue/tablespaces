import { useDatabase } from '../../database'
import { projections, projectionMetrics } from '../../database/schema'
import { eq } from 'drizzle-orm'
import { requireEditor } from '../../utils/requireAdmin'
import { randomUUID } from 'node:crypto'

export default defineEventHandler(async (event) => {
  await requireEditor(event)
  const id = getRouterParam(event, 'id')!
  const body = await readBody(event)

  await useDatabase().update(projections).set({
    title:       body.title,
    description: body.description,
    slug:        body.slug,
    status:      body.status,
    rowAxis:     JSON.stringify(body.rowAxis),
    colAxis:     JSON.stringify(body.colAxis),
    tags:        JSON.stringify(body.tags ?? []),
    updatedAt:   new Date(),
  }).where(eq(projections.id, id))

  // Replace metrics if provided
  if (body.metrics) {
    await useDatabase().delete(projectionMetrics).where(eq(projectionMetrics.projectionId, id))
    for (const [i, m] of (body.metrics as { key: string; label: string; computeType: string }[]).entries()) {
      await useDatabase().insert(projectionMetrics).values({
        id:           randomUUID(),
        projectionId: id,
        key:          m.key,
        label:        m.label,
        computeType:  m.computeType ?? 'auto',
        sortOrder:    i,
      })
    }
  }

  return { ok: true }
})
