export interface AxisLabel {
  key: string
  label: string
  sublabel?: string
  group?: string
  outside?: boolean
}

export interface Axis {
  id: string
  name: string
  labels: AxisLabel[]
}

export interface CellData {
  names: string[]
  meta?: string
  tags_emitted?: string[]
  pageId?: string | null
  pageSlug?: string | null
  pageTitle?: string | null
}

export interface DrillTable {
  title: string
  cols: string[]
  rows: string[]
  data: Record<string, string>
}

export interface Cell {
  key: string
  cell: CellData
  drill?: DrillTable
}

export interface Projection {
  id: string
  title: string
  description: string
  tags?: string[]
  rowAxis: Axis
  colAxis: Axis
  cells: Record<string, CellData>
  subProjections?: Record<string, SubProjection>
}

export interface SubProjection {
  title: string
  rowLabels: string[]
  colLabels: string[]
  data: Record<string, string>
}

// ─── Page ────────────────────────────────────────────────────────────────────

export interface PageData {
  id: string
  slug: string
  title: string
  prose: string
  tags: string[]
  status: string
  authorName: string | null
  projectionId: string | null
  embeddedProjection: Projection | null
  usedIn: Array<{
    projectionId: string
    projectionSlug: string | null
    projectionTitle: string | null
    rowKey: string
    colKey: string
  }>
  updatedAt: string | null
}

export interface PageSummary {
  id: string
  slug: string
  title: string
  tags: string[]
  status: string
  authorName: string | null
  projectionId: string | null
  updatedAt: string | null
}

export interface SearchResult {
  pages: Array<{ id: string; slug: string; title: string; tags: string[]; prose: string }>
  tables: Array<{ id: string; slug: string; title: string; description: string; tags: string[] }>
}
