import { runMigrations } from '../database'
import { seedDemoData } from '../database/seed'

export default defineNitroPlugin(async () => {
  if (!process.env.DATABASE_URL) {
    console.warn('[tablespaces] DATABASE_URL not set — skipping migrations')
    return
  }
  try {
    await runMigrations()
    console.log('[tablespaces] Database migrations applied')
    await seedDemoData()
  }
  catch (err) {
    console.error('[tablespaces] Migration failed:', err)
  }
})
