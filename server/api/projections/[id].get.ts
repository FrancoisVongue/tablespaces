import { useDatabase } from '../../database'
import { projections, cells, projectionMetrics, pages } from '../../database/schema'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const db = useDatabase()
  const id = getRouterParam(event, 'id')!

  const [proj] = await db.select().from(projections).where(eq(projections.id, id))
  if (!proj) throw createError({ statusCode: 404, message: 'Not found' })

  const cellRows = await db
    .select({
      id:           cells.id,
      rowKey:       cells.rowKey,
      colKey:       cells.colKey,
      names:        cells.names,
      meta:         cells.meta,
      prose:        cells.prose,
      tagsEmitted:  cells.tagsEmitted,
      pageId:       cells.pageId,
      metricValues: cells.metricValues,
      pageSlug:     pages.slug,
      pageTitle:    pages.title,
    })
    .from(cells)
    .leftJoin(pages, eq(cells.pageId, pages.id))
    .where(eq(cells.projectionId, id))

  const metricRows = await db
    .select()
    .from(projectionMetrics)
    .where(eq(projectionMetrics.projectionId, id))

  const cellsMap: Record<string, unknown> = {}
  for (const c of cellRows) {
    cellsMap[`${c.rowKey}:${c.colKey}`] = {
      id:           c.id,
      names:        JSON.parse(c.names),
      meta:         c.meta,
      prose:        c.prose,
      tagsEmitted:  JSON.parse(c.tagsEmitted),
      pageId:       c.pageId,
      pageSlug:     c.pageSlug,
      pageTitle:    c.pageTitle,
      metricValues: JSON.parse(c.metricValues),
    }
  }

  return {
    id:          proj.id,
    slug:        proj.slug,
    authorId:    proj.authorId,
    title:       proj.title,
    description: proj.description,
    status:      proj.status,
    rowAxis:     JSON.parse(proj.rowAxis),
    colAxis:     JSON.parse(proj.colAxis),
    tags:        JSON.parse(proj.tags),
    cells:       cellsMap,
    metrics:     metricRows,
    updatedAt:   proj.updatedAt,
  }
})
