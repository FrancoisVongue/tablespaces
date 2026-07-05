import { useDatabase } from '../../../database'
import { projections, cells, projectionMetrics, pages } from '../../../database/schema'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const db = useDatabase()
  const slug = getRouterParam(event, 'slug')!

  const [proj] = await db.select().from(projections).where(eq(projections.slug, slug))
  if (!proj) throw createError({ statusCode: 404, message: 'Table not found' })

  // JOIN with pages to get pageSlug/pageTitle per cell in one query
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
    .where(eq(cells.projectionId, proj.id))

  const metricRows = await db
    .select()
    .from(projectionMetrics)
    .where(eq(projectionMetrics.projectionId, proj.id))

  const cellsMap: Record<string, unknown> = {}
  for (const c of cellRows) {
    cellsMap[`${c.rowKey}:${c.colKey}`] = {
      id:           c.id,
      names:        JSON.parse(c.names),
      meta:         c.meta,
      prose:        c.prose,
      tagsEmitted:  JSON.parse(c.tagsEmitted),
      pageId:       c.pageId,
      pageSlug:     c.pageSlug,   // ← used for navigation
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
