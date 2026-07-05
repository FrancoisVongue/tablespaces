import { Pool } from 'pg'
import { drizzle } from 'drizzle-orm/node-postgres'
import * as schema from './schema'

let _db: ReturnType<typeof drizzle> | null = null

export function useDatabase() {
  if (!_db) {
    const pool = new Pool({ connectionString: process.env.DATABASE_URL })
    _db = drizzle(pool, { schema })
  }
  return _db
}

/**
 * Idempotent — safe to call every startup.
 * Order matters: users → projections → pages → cells → rest.
 */
export async function runMigrations() {
  const db = useDatabase()
  await db.execute(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'author',
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS projections (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      author_id TEXT NOT NULL REFERENCES users(id),
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'draft',
      row_axis TEXT NOT NULL,
      col_axis TEXT NOT NULL,
      tags TEXT NOT NULL DEFAULT '[]',
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS pages (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      author_id TEXT NOT NULL REFERENCES users(id),
      title TEXT NOT NULL,
      prose TEXT NOT NULL DEFAULT '',
      tags TEXT NOT NULL DEFAULT '[]',
      projection_id TEXT REFERENCES projections(id),
      status TEXT NOT NULL DEFAULT 'draft',
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS cells (
      id TEXT PRIMARY KEY,
      projection_id TEXT NOT NULL REFERENCES projections(id) ON DELETE CASCADE,
      row_key TEXT NOT NULL,
      col_key TEXT NOT NULL,
      names TEXT NOT NULL DEFAULT '[]',
      meta TEXT NOT NULL DEFAULT '',
      prose TEXT NOT NULL DEFAULT '',
      tags_emitted TEXT NOT NULL DEFAULT '[]',
      page_id TEXT REFERENCES pages(id),
      metric_values TEXT NOT NULL DEFAULT '{}',
      updated_at TIMESTAMPTZ DEFAULT NOW(),
      UNIQUE (projection_id, row_key, col_key)
    );

    CREATE TABLE IF NOT EXISTS projection_metrics (
      id TEXT PRIMARY KEY,
      projection_id TEXT NOT NULL REFERENCES projections(id) ON DELETE CASCADE,
      key TEXT NOT NULL,
      label TEXT NOT NULL,
      compute_type TEXT NOT NULL DEFAULT 'auto',
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS paths (
      id TEXT PRIMARY KEY,
      curator_id TEXT NOT NULL REFERENCES users(id),
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      projection_ids TEXT NOT NULL DEFAULT '[]',
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
  `)

  // Additive migrations — safe to run on existing DBs
  await db.execute(`
    ALTER TABLE cells ADD COLUMN IF NOT EXISTS page_id TEXT REFERENCES pages(id);
  `)
}
