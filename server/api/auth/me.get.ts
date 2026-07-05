import type { SessionUser } from '../../utils/requireAdmin'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  return (session?.user as SessionUser | undefined) ?? null
})
