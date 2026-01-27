import type { CollectionConfig } from 'payload'

export const Stats: CollectionConfig = {
  slug: 'stats',
  access: {
    read: ({ req: { user } }) => !!user, // Only authenticated users can read stats
    create: ({ req: { user } }) => !!user,
    update: ({ req: { user } }) => !!user,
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
