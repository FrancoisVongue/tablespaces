import bcrypt from 'bcrypt'
import { useDatabase } from '../../database'
import { users } from '../../database/schema'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const { email, password } = await readBody(event)
  if (!email || !password) throw createError({ statusCode: 400, message: 'Email and password required' })

  const db = useDatabase()
  const [user] = await db.select().from(users).where(eq(users.email, email.toLowerCase()))

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw createError({ statusCode: 401, message: 'Invalid credentials' })
  }

  await setUserSession(event, {
    user: { id: user.id, email: user.email, name: user.name, role: user.role },
  })

  return { ok: true, role: user.role }
})
