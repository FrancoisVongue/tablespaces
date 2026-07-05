import { useDatabase } from '../../database'
import { pages, projections, cells, users } from '../../database/schema'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')!
  const db = useDatabase()

  const [page] = await db
    .select()
    .from(pages)
    .leftJoin(users, eq(pages.authorId, users.id))
    .where(eq(pages.id, id))
    .limit(1)

  if (!page) throw createError({ statusCode: 404, message: 'Page not found' })

  // Load the embedded projection if present
  let embeddedProjection = null
  if (page.pages.projectionId) {
    const [proj] = await db
      .select()
      .from(projections)
      .where(eq(projections.id, page.pages.projectionId))
      .limit(1)

    if (proj) {
      const projCells = await db
        .select()
        .from(cells)
        .where(eq(cells.projectionId, proj.id))

      const cellMap: Record<string, unknown> = {}
      for (const c of projCells) {
        cellMap[`${c.rowKey}:${c.colKey}`] = {
          names:        JSON.parse(c.names),
          meta:         c.meta,
          tagsEmitted:  JSON.parse(c.tagsEmitted),
          pageId:       c.pageId,
          metricValues: JSON.parse(c.metricValues),
        }
      }
      embeddedProjection = {
        id:          proj.id,
        slug:        proj.slug,
        title:       proj.title,
        description: proj.description,
        rowAxis:     JSON.parse(proj.rowAxis),
        colAxis:     JSON.parse(proj.colAxis),
        tags:        JSON.parse(proj.tags),
        cells:       cellMap,
      }
    }
  }

  // Cells across all projections that hard-link to this page
  const usedIn = await db
    .select({ projectionId: cells.projectionId, rowKey: cells.rowKey, colKey: cells.colKey })
    .from(cells)
    .where(eq(cells.pageId, id))

  return {
    id:               page.pages.id,
    slug:             page.pages.slug,
    title:            page.pages.title,
    prose:            page.pages.prose,
    tags:             JSON.parse(page.pages.tags),
    status:           page.pages.status,
    authorName:       page.users?.name ?? null,
    projectionId:     page.pages.projectionId,
    embeddedProjection,
    usedIn,
    updatedAt:        page.pages.updatedAt,
  }
})
