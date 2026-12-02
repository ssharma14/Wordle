import { getPayload, Payload } from 'payload'
import config from '@/payload.config'

import { describe, it, beforeAll, expect } from 'vitest'

// Checks that players can only see and change their own account and stats.
// Runs against the database in DATABASE_URL, using a unique suffix so it
// never touches real accounts.

let payload: Payload
const run = Date.now()
const email = (name: string) => `${name}-${run}@access-test.local`
const password = 'test-password-123'

describe('access control', () => {
  let alice: any
  let bob: any
  let admin: any
  let aliceStats: any

  beforeAll(async () => {
    process.env.ADMIN_EMAIL = email('admin')
    payload = await getPayload({ config: await config })

    alice = await payload.create({ collection: 'users', data: { email: email('alice'), password } })
    bob = await payload.create({ collection: 'users', data: { email: email('bob'), password } })
    admin = await payload.create({ collection: 'users', data: { email: email('admin'), password } })

    aliceStats = await payload.create({
      collection: 'stats',
      data: { user: alice.id, gamesPlayed: 3 },
      user: alice,
      overrideAccess: false,
    })
  })

  const asUser = (user: any) => ({ user, overrideAccess: false as const })

  it('a player only sees their own account', async () => {
    const res = await payload.find({ collection: 'users', ...asUser(bob) })
    expect(res.docs.map((u) => u.email)).toEqual([email('bob')])
  })

  it("a player cannot change another player's email or password", async () => {
    await expect(
      payload.update({
        collection: 'users',
        id: alice.id,
        data: { email: email('hijacked'), password: 'new-password-456' },
        ...asUser(bob),
      }),
    ).rejects.toThrow()
  })

  it('a player cannot delete accounts', async () => {
    await expect(payload.delete({ collection: 'users', id: alice.id, ...asUser(bob) })).rejects.toThrow()
  })

  it("a player cannot read or edit another player's stats", async () => {
    const res = await payload.find({ collection: 'stats', ...asUser(bob) })
    expect(res.docs).toHaveLength(0)
    await expect(
      payload.update({ collection: 'stats', id: aliceStats.id, data: { gamesWon: 999 }, ...asUser(bob) }),
    ).rejects.toThrow()
  })

  it('stats are always created for the logged-in player', async () => {
    const created = await payload.create({
      collection: 'stats',
      data: { user: alice.id, gamesPlayed: 1 },
      ...asUser(bob),
    })
    const owner = typeof created.user === 'object' ? created.user.id : created.user
    expect(owner).toBe(bob.id)
  })

  it('only the admin can use the admin panel and see everyone', async () => {
    const res = await payload.find({ collection: 'users', ...asUser(admin), limit: 100 })
    expect(res.docs.length).toBeGreaterThanOrEqual(3)
    const usersConfig = payload.collections.users.config
    expect(await usersConfig.access.admin!({ req: { user: admin } } as any)).toBe(true)
    expect(await usersConfig.access.admin!({ req: { user: bob } } as any)).toBe(false)
  })
})
