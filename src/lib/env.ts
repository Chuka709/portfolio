/**
 * Орчны хувьсагчийг нэг газарт уншиж шалгана. Нууц түлхүүр зөвхөн серверт, repo-д хэзээ ч орохгүй.
 */
const isProd = process.env.NODE_ENV === 'production'

function required(name: string): string {
  const value = process.env[name]
  if (!value) {
    if (isProd) throw new Error(`Орчны хувьсагч дутуу: ${name}`)
    return ''
  }
  return value
}

const secret = required('PAYLOAD_SECRET')
if (isProd && secret.length < 32) {
  throw new Error('PAYLOAD_SECRET дор хаяж 32 тэмдэгт байна (openssl rand -hex 32).')
}

// Товлосон нийтлэлийг ажиллуулах Vercel Cron-ын нууц (docs/cms.md).
const cronSecret = process.env.CRON_SECRET || ''
if (isProd && process.env.REQUIRE_CRON !== 'false' && cronSecret.length < 32) {
  throw new Error('CRON_SECRET дор хаяж 32 тэмдэгт байна (openssl rand -hex 32).')
}

const s3 = {
  bucket: process.env.S3_BUCKET || '',
  endpoint: process.env.S3_ENDPOINT || '',
  region: process.env.S3_REGION || '',
  accessKeyId: process.env.S3_ACCESS_KEY_ID || '',
  secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || '',
}
const s3Enabled = Boolean(
  s3.bucket && s3.endpoint && s3.region && s3.accessKeyId && s3.secretAccessKey,
)

if (isProd && process.env.REQUIRE_S3 !== 'false' && !s3Enabled) {
  // Vercel-ийн serverless дискэнд файл хадгалах боломжгүй тул үйлдвэрлэлд Storage заавал.
  throw new Error('Үйлдвэрлэлийн орчинд S3_* (Supabase Storage) хувьсагчууд заавал.')
}

const vercelOrigins = [
  process.env.VERCEL_URL,
  process.env.VERCEL_BRANCH_URL,
  process.env.VERCEL_PROJECT_PRODUCTION_URL,
]
  .filter((h): h is string => Boolean(h))
  .map((h) => `https://${h}`)

const serverUrl = (
  process.env.NEXT_PUBLIC_SERVER_URL ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000')
).replace(/\/$/, '')

export const env = {
  isProd,
  payloadSecret: secret,
  databaseUri: required('DATABASE_URI'),
  databaseCaCert: process.env.DATABASE_CA_CERT || '',
  dbPoolMax: Number(process.env.DB_POOL_MAX || 5),
  serverUrl,
  /** CSRF/CORS-д зөвшөөрөх өөрийн домэйнууд (Vercel preview-ийн хаягуудыг оруулаад). */
  allowedOrigins: [...new Set([serverUrl, ...vercelOrigins])],
  s3,
  s3Enabled,
}
