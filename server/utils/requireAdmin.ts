import type { H3Event } from 'h3'

export type SessionUser = { id: string; email: string; role: string }

export async function requireAuth(event: H3Event): Promise<SessionUser> {
  const session = await getUserSession(event)
  const user = session?.user as SessionUser | undefined
  if (!user?.id) throw createError({ statusCode: 401, message: 'Not authenticated' })
  return user
}

export async function requireRole(event: H3Event, ...roles: string[]): Promise<SessionUser> {
  const user = await requireAuth(event)
  if (!roles.includes(user.role)) {
    throw createError({ statusCode: 403, message: 'Insufficient permissions' })
  }
  return user
}

/** Shorthand: admin or moderator can mutate anything */
export async function requireEditor(event: H3Event): Promise<SessionUser> {
  return requireRole(event, 'admin', 'moderator', 'author')
}
