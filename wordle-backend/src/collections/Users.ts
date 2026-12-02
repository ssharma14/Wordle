import type { CollectionConfig } from 'payload'

import { adminOnly, isAdmin, selfOrAdmin } from '../access'

export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    useAsTitle: 'email',
  },
  auth: true,
  access: {
    // Only the site owner can log in to /admin.
    admin: ({ req: { user } }) => isAdmin(user),
    create: () => true, // Public registration for players
    // Without these, Payload lets ANY logged-in user read, edit (including
    // email/password) or delete ANY account.
    read: selfOrAdmin,
    update: selfOrAdmin,
    delete: adminOnly,
  },
  fields: [
    // Email added by default
  ],
}
