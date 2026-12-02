import type { Access } from 'payload'

type MaybeUser = { id?: string | number; email?: string } | null | undefined

// The site owner, set with ADMIN_EMAIL in .env. Only this account can use the
// Payload admin panel or see other players' data. Players register through
// the public sign-up, and email is unique, so nobody else can claim it.
export const isAdmin = (user: MaybeUser): boolean =>
  Boolean(user?.email && process.env.ADMIN_EMAIL && user.email === process.env.ADMIN_EMAIL)

export const adminOnly: Access = ({ req: { user } }) => isAdmin(user)

// Users: the admin sees everyone; a player sees only their own account.
export const selfOrAdmin: Access = ({ req: { user } }) => {
  if (isAdmin(user)) return true
  return user ? { id: { equals: user.id } } : false
}

// Stats: the admin sees everything; a player sees only their own stats.
export const ownStatsOrAdmin: Access = ({ req: { user } }) => {
  if (isAdmin(user)) return true
  return user ? { user: { equals: user.id } } : false
}
