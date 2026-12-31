import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { s3Storage } from '@payloadcms/storage-s3'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { Categories } from './collections/Categories'
import { Documents } from './collections/Documents'
import { Inquiries } from './collections/Inquiries'
import { Media } from './collections/Media'
import { PageStats, StatVisitors } from './collections/PageStats'
import { Pages } from './collections/Pages'
import { Posts } from './collections/Posts'
import { Projects } from './collections/Projects'
import { Users } from './collections/Users'
import { Brand } from './globals/Brand'
import { Navigation } from './globals/Navigation'
import { SiteSettings } from './globals/SiteSettings'
import { hasRole } from './access'
import { isCronRequest } from './lib/cron'
import { env } from './lib/env'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

/**
 * Supabase-ийн гэрчилгээг (CA) өгсөн бол TLS-ийг бүрэн шалгана.
 * URI доторх sslmode нь ssl тохиргоог дарж бичдэг тул тэр үед хасна.
 */
function poolConfig() {
  if (!env.databaseCaCert) {
    return { connectionString: env.databaseUri, max: env.dbPoolMax }
  }
  const url = new URL(env.databaseUri)
  url.searchParams.delete('sslmode')
  return {
    connectionString: url.toString(),
    max: env.dbPoolMax,
    ssl: { ca: env.databaseCaCert.replace(/\\n/g, '\n'), rejectUnauthorized: true },
  }
}

export default buildConfig({
  serverURL: env.serverUrl,
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    // Gravatar-ын оронд энгийн дүрс: имэйлийн hash гадны сайтад очихгүй, CSP-д хаагдсан зураг гарахгүй.
    avatar: 'default',
    components: {
      graphics: {
        Icon: '/components/admin/BrandGraphics#AdminIcon',
        Logo: '/components/admin/BrandGraphics#AdminLogo',
      },
      // Өөрийн cookie-гүй статистик (lib/stats): цэсний холбоос, самбарын товч, /admin/stats хуудас.
      afterNavLinks: ['/components/admin/stats/StatsNavLink#StatsNavLink'],
      beforeDashboard: ['/components/admin/stats/StatsSummary#StatsSummary'],
      views: {
        stats: {
          Component: '/components/admin/stats/StatsView#StatsView',
          path: '/stats',
          meta: { title: 'Статистик' },
        },
      },
    },
    meta: {
      titleSuffix: ' · Admin',
      robots: 'noindex, nofollow',
      // Сайтын favicon (src/app/icon.svg); Payload-ийн анхдагч дүрсний оронд.
      icons: [{ rel: 'icon', type: 'image/svg+xml', url: '/icon.svg' }],
    },
  },
  collections: [
    Pages,
    Projects,
    Categories,
    Posts,
    Media,
    Documents,
    Inquiries,
    Users,
    PageStats,
    StatVisitors,
  ],
  globals: [SiteSettings, Brand, Navigation],
  editor: lexicalEditor(),
  localization: {
    locales: [
      { code: 'mn', label: 'Монгол' },
      { code: 'en', label: 'English' },
    ],
    defaultLocale: 'mn',
    fallback: true,
  },
  secret: env.payloadSecret,
  // Зөвхөн өөрийн домэйноос ирсэн хүсэлтийг cookie-гоор зөвшөөрнө.
  cors: env.allowedOrigins,
  csrf: env.allowedOrigins,
  // GraphQL ашиглахгүй тул бүрэн унтраав (халдлагын гадаргууг багасгана).
  graphQL: { disable: true },
  maxDepth: 3,
  defaultDepth: 1,
  telemetry: false,
  upload: {
    limits: { fileSize: 8 * 1024 * 1024 },
    abortOnLimit: true,
  },
  // Товлосон нийтлэл (schedulePublish): Vercel Cron `/api/payload-jobs/run`-ийг CRON_SECRET-ээр дуудна.
  jobs: {
    access: {
      run: ({ req }) => hasRole(req.user, 'admin') || isCronRequest(req.headers),
      queue: ({ req }) => hasRole(req.user, 'admin', 'editor'),
      cancel: ({ req }) => hasRole(req.user, 'admin', 'editor'),
    },
    deleteJobOnComplete: true,
  },
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: postgresAdapter({
    pool: poolConfig(),
    migrationDir: path.resolve(dirname, 'migrations'),
    // Үйлдвэрлэлд migration-ыг build-ийн өмнө `payload migrate`-ээр ажиллуулна (pnpm ci:build).
    push: false,
  }),
  sharp,
  plugins: [
    s3Storage({
      enabled: env.s3Enabled,
      collections: { media: { prefix: 'media' }, documents: { prefix: 'documents' } },
      bucket: env.s3.bucket,
      config: {
        endpoint: env.s3.endpoint,
        region: env.s3.region,
        forcePathStyle: true,
        credentials: { accessKeyId: env.s3.accessKeyId, secretAccessKey: env.s3.secretAccessKey },
      },
    }),
  ],
})
