import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { s3Storage } from '@payloadcms/storage-s3'
import path from 'node:path'
import { buildConfig, type Plugin } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'node:url'

import { isConfiguredPostgresUri, isConfiguredS3Endpoint } from './lib/env'
import { Articles } from './payload/collections/Articles'
import { AudioMedia } from './payload/collections/AudioMedia'
import { Authors } from './payload/collections/Authors'
import { Categories } from './payload/collections/Categories'
import { Media } from './payload/collections/Media'
import { Pages } from './payload/collections/Pages'
import { PronunciationRules } from './payload/collections/PronunciationRules'
import { Redirects } from './payload/collections/Redirects'
import { Series } from './payload/collections/Series'
import { Subcategories } from './payload/collections/Subcategories'
import { Tags } from './payload/collections/Tags'
import { TtsUsageLogs } from './payload/collections/TtsUsageLogs'
import { Users } from './payload/collections/Users'
import { HomepageSettings } from './payload/globals/HomepageSettings'
import { SiteSettings } from './payload/globals/SiteSettings'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const hasS3Config = Boolean(
  process.env.S3_BUCKET &&
    process.env.S3_ACCESS_KEY_ID &&
    process.env.S3_SECRET_ACCESS_KEY &&
    isConfiguredS3Endpoint(process.env.S3_ENDPOINT) &&
    !/replace-with-/i.test(process.env.S3_ACCESS_KEY_ID) &&
    !/replace-with-/i.test(process.env.S3_SECRET_ACCESS_KEY),
)

const plugins: Plugin[] = []

if (hasS3Config) {
  plugins.push(
    s3Storage({
      collections: {
        media: {
          prefix: 'media',
          generateFileURL: process.env.NEXT_PUBLIC_MEDIA_BASE_URL
            ? ({ filename: f, prefix }) =>
                `${process.env.NEXT_PUBLIC_MEDIA_BASE_URL!.replace(/\/$/, '')}/${prefix}/${f}`
            : undefined,
        },
        'audio-media': {
          prefix: 'audio',
          generateFileURL: process.env.NEXT_PUBLIC_MEDIA_BASE_URL
            ? ({ filename: f, prefix }) =>
                `${process.env.NEXT_PUBLIC_MEDIA_BASE_URL!.replace(/\/$/, '')}/${prefix}/${f}`
            : undefined,
        },
      },
      bucket: process.env.S3_BUCKET!,
      config: {
        forcePathStyle: true,
        endpoint: process.env.S3_ENDPOINT!,
        region: process.env.S3_REGION || 'ap-south-1',
        credentials: {
          accessKeyId: process.env.S3_ACCESS_KEY_ID!,
          secretAccessKey: process.env.S3_SECRET_ACCESS_KEY!,
        },
      },
    }),
  )
}

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    meta: {
      titleSuffix: ' — மதுரம் மீடியா CMS',
    },
  },
  localization: {
    locales: [
      { label: 'தமிழ்', code: 'ta' },
      { label: 'English', code: 'en' },
    ],
    defaultLocale: 'ta',
    fallback: true,
  },
  collections: [
    Articles,
    Categories,
    Subcategories,
    Authors,
    Series,
    Tags,
    Media,
    AudioMedia,
    Pages,
    Redirects,
    PronunciationRules,
    TtsUsageLogs,
    Users,
  ],
  globals: [HomepageSettings, SiteSettings],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || 'dev-only-secret-change-in-production-32chars',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString: isConfiguredPostgresUri(process.env.DATABASE_URI)
        ? process.env.DATABASE_URI!
        : 'postgresql://postgres:postgres@127.0.0.1:5432/madhuram_media',
      max: Number(process.env.DATABASE_POOL_MAX || 8),
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 5000,
    },
    // Keep schema push disabled in production; use explicit migrations instead
    push: process.env.NODE_ENV !== 'production',
  }),
  jobs: {
    access: {
      run: ({ req }) => {
        if (req.user && (req.user as { role?: string }).role === 'admin') return true
        const cronSecret = process.env.CRON_SECRET
        const authHeader = req.headers.get('authorization')
        if (cronSecret && authHeader === `Bearer ${cronSecret}`) return true
        return false
      },
    },
    tasks: [],
  },
  plugins,
  sharp,
})
