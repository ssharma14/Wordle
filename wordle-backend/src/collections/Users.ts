import type { CollectionConfig } from 'payload'

export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    useAsTitle: 'email',
  },
  auth: true,
  access: {
    create: () => true, // Allow public registration
    read: ({ req: { user } }) => !!user, // Only authenticated users can read
  },
  fields: [
    // Email added by default
    // Add more fields as needed
  ],
}
