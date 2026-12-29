import config from '@payload-config'
import { sql } from '@payloadcms/db-postgres'
import { getPayload } from 'payload'

/**
 * /healthz — ажиллагааны хяналт (uptime) энэ замыг шалгана: сервер ажиллаж, DB хариулж байвал 200.
 * Дотоод алдааны мэдээлэл гаргахгүй. Олон дахин дуудаж DB-г ачааллахгүйн тулд хариуг
 * instance тутамд 30 секунд санана.
 */
export const dynamic = 'force-dynamic'

const TTL_MS = 30_000
let last: { ok: boolean; at: number } | null = null

async function check(): Promise<boolean> {
  if (last && Date.now() - last.at < TTL_MS) return last.ok
  let ok = false
  try {
    const payload = await getPayload({ config })
    await Promise.race([
      payload.db.drizzle.execute(sql`select 1`),
      new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 5_000)),
    ])
    ok = true
  } catch {
    ok = false
  }
  last = { ok, at: Date.now() }
  return ok
}

export async function GET() {
  const ok = await check()
  return Response.json(
    { status: ok ? 'ok' : 'error' },
    {
      status: ok ? 200 : 503,
      headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' },
    },
  )
}
