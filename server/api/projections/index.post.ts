import { useDatabase } from '../../database'
import { projections } from '../../database/schema'
import { requireEditor } from '../../utils/requireAdmin'
import { randomUUID } from 'node:crypto'

export default defineEventHandler(async (event) => {
  const user = await requireEditor(event)
  const body = await readBody(event)

  const id = randomUUID()

  await useDatabase().insert(projections).values({
    id,
    slug:        body.slug,
    authorId:    user.id,
    title:       body.title,
    description: body.description ?? '',
    status:      'draft',
    rowAxis:     JSON.stringify(body.rowAxis),
    colAxis:     JSON.stringify(body.colAxis),
    tags:        JSON.stringify(body.tags ?? []),
  })

  return { id }
})
