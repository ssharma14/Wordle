import { mongooseAdapter } from '@payloadcms/db-mongodb'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Stats } from './collections/Stats'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    livePreview: {
      url: process.env.LIVE_PREVIEW_URL || 'http://localhost:3001',
      collections: ['pages'],
    },
  },
  collections: [Users, Stats],
  editor: lexicalEditor(),
  // Refuse to start without a real secret: an empty one would let anyone
  // forge login tokens.
  secret:
    process.env.PAYLOAD_SECRET ||
    (() => {
      throw new Error('PAYLOAD_SECRET is not set')
    })(),
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: mongooseAdapter({
    url: process.env.DATABASE_URL || '',
  }),
  sharp,
  plugins: [],
  cors: process.env.CORS_ORIGINS
    ? process.env.CORS_ORIGINS.split(',')
    : ['http://localhost:3001', 'http://127.0.0.1:3001'],
  csrf: process.env.CSRF_ORIGINS
    ? process.env.CSRF_ORIGINS.split(',')
    : ['http://localhost:3001', 'http://127.0.0.1:3001'],
})
