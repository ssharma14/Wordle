import type { CollectionConfig } from 'payload'

import { adminOnly, isAdmin, ownStatsOrAdmin } from '../access'

export const Stats: CollectionConfig = {
  slug: 'stats',
  access: {
    // Each player can only see and change their own stats document.
    read: ownStatsOrAdmin,
    create: ({ req: { user } }) => Boolean(user),
    update: ownStatsOrAdmin,
    delete: adminOnly,
  },
  hooks: {
    beforeChange: [
      // Players can't create or move stats onto someone else's account.
      ({ req, data }) => {
        if (req.user && !isAdmin(req.user)) {
          data.user = req.user.id
        }
        return data
      },
    ],
  },
  fields: [
    {
      name: 'user',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      unique: true,
    },
    {
      name: 'gamesPlayed',
      type: 'number',
      defaultValue: 0,
    },
    {
      name: 'gamesWon',
      type: 'number',
      defaultValue: 0,
    },
    {
      name: 'currentStreak',
      type: 'number',
      defaultValue: 0,
    },
    {
      name: 'maxStreak',
      type: 'number',
      defaultValue: 0,
    },
    {
      name: 'guessDistribution',
      type: 'json',
      defaultValue: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 },
    },
  ],
}
