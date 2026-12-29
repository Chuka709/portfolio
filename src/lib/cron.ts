import { timingSafeEqual } from 'node:crypto'

/**
 * Vercel Cron хүсэлт эсэх: `Authorization: Bearer <CRON_SECRET>`. Нууц тохируулаагүй бол
 * хэзээ ч true биш. Хугацааны ялгаагаар нууцыг таахаас сэргийлж timingSafeEqual.
 */
export function isCronRequest(
  headers: Headers | undefined,
  secret = process.env.CRON_SECRET,
): boolean {
  if (!secret || secret.length < 32 || !headers) return false
  const got = Buffer.from(headers.get('authorization') ?? '', 'utf8')
  const want = Buffer.from(`Bearer ${secret}`, 'utf8')
  return got.length === want.length && timingSafeEqual(got, want)
}
