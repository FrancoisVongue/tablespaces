import bcrypt from 'bcrypt'
import { useDatabase, runMigrations } from '../../database'
import { users } from '../../database/schema'
import { randomUUID } from 'node:crypto'
import { count } from 'drizzle-orm'

/**
 * One-time endpoint: creates the first admin user.
 * Disabled once any user exists. Protected by SEED_SECRET env var.
 */
export default defineEventHandler(async (event) => {
  const { email, password, name, secret } = await readBody(event)

  if (secret !== process.env.SEED_SECRET) {
    throw createError({ statusCode: 403, message: 'Invalid seed secret' })
  }

  await runMigrations()

  const db = useDatabase()
  const [{ value: userCount }] = await db.select({ value: count() }).from(users)

  if (Number(userCount) > 0) {
    throw createError({ statusCode: 409, message: 'Admin already exists' })
  }

  const passwordHash = await bcrypt.hash(password, 12)
  await db.insert(users).values({
    id:           randomUUID(),
    email:        email.toLowerCase(),
    passwordHash,
    name:         name ?? email,
    role:         'admin',
  })

  return { ok: true }
})
