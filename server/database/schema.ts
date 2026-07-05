import { pgTable, text, timestamp, integer } from 'drizzle-orm/pg-core'

// ─── Users ───────────────────────────────────────────────────────────────────

export const users = pgTable('users', {
  id:           text('id').primaryKey(),
  email:        text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  name:         text('name').notNull(),
  role:         text('role').notNull().default('author'),  // 'admin' | 'author' | 'moderator'
  createdAt:    timestamp('created_at').defaultNow(),
})

// ─── Projections (tables) ─────────────────────────────────────────────────────

export const projections = pgTable('projections', {
  id:          text('id').primaryKey(),
  slug:        text('slug').notNull().unique(),
  authorId:    text('author_id').notNull().references(() => users.id),
  title:       text('title').notNull(),
  description: text('description').notNull().default(''),
  status:      text('status').notNull().default('draft'),  // 'draft' | 'published'
  rowAxis:     text('row_axis').notNull(),   // JSON: Axis
  colAxis:     text('col_axis').notNull(),   // JSON: Axis
  tags:        text('tags').notNull().default('[]'),        // JSON: string[]
  createdAt:   timestamp('created_at').defaultNow(),
  updatedAt:   timestamp('updated_at').defaultNow(),
})

// ─── Pages (independent documents) ───────────────────────────────────────────
// A page has prose + optional embedded projection.
// Cells link to pages (hard link) or emit tags (soft link).
// The same page can be referenced from cells in multiple projections.

export const pages = pgTable('pages', {
  id:           text('id').primaryKey(),
  slug:         text('slug').notNull().unique(),
  authorId:     text('author_id').notNull().references(() => users.id),
  title:        text('title').notNull(),
  prose:        text('prose').notNull().default(''),           // Markdown
  tags:         text('tags').notNull().default('[]'),          // JSON: string[]
  projectionId: text('projection_id').references(() => projections.id),  // optional embedded table
  status:       text('status').notNull().default('draft'),     // 'draft' | 'published'
  createdAt:    timestamp('created_at').defaultNow(),
  updatedAt:    timestamp('updated_at').defaultNow(),
})

// ─── Cells ───────────────────────────────────────────────────────────────────

export const cells = pgTable('cells', {
  id:           text('id').primaryKey(),
  projectionId: text('projection_id').notNull().references(() => projections.id, { onDelete: 'cascade' }),
  rowKey:       text('row_key').notNull(),
  colKey:       text('col_key').notNull(),
  names:        text('names').notNull().default('[]'),          // JSON: string[]
  meta:         text('meta').notNull().default(''),
  prose:        text('prose').notNull().default(''),            // legacy inline prose
  tagsEmitted:  text('tags_emitted').notNull().default('[]'),   // JSON: string[] — soft links
  pageId:       text('page_id').references(() => pages.id),    // hard link to a Page
  metricValues: text('metric_values').notNull().default('{}'),  // JSON
  updatedAt:    timestamp('updated_at').defaultNow(),
}, (t) => [])

// ─── Projection metrics config ────────────────────────────────────────────────

export const projectionMetrics = pgTable('projection_metrics', {
  id:           text('id').primaryKey(),
  projectionId: text('projection_id').notNull().references(() => projections.id, { onDelete: 'cascade' }),
  key:          text('key').notNull(),
  label:        text('label').notNull(),
  computeType:  text('compute_type').notNull().default('auto'),  // 'auto' | 'manual'
  sortOrder:    integer('sort_order').notNull().default(0),
})

// ─── Paths (curated sequences) ────────────────────────────────────────────────

export const paths = pgTable('paths', {
  id:            text('id').primaryKey(),
  curatorId:     text('curator_id').notNull().references(() => users.id),
  title:         text('title').notNull(),
  description:   text('description').notNull().default(''),
  projectionIds: text('projection_ids').notNull().default('[]'),  // JSON: string[]
  createdAt:     timestamp('created_at').defaultNow(),
})
