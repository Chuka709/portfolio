/**
 * Зочдын статистикийн цуглуулга (цэвэр функцууд + SQL). Cookie, IP, хувь хүний мөр хадгалахгүй:
 * өдрийн нийлбэр (page_stats) ба өдөр бүр өөр давстай зочны hash (stat_visitors).
 * Хамгаалалт: зөвхөн нийтлэгдсэн хуудасны зам, ботын хөтөч алгасна, зочин тутам өдөрт
 * PER_VISITOR_DAY үзэлтээс хэтэрвэл тоолохгүй, эх сурвалж/улс/төхөөрөмжийг зочны өдрийн
 * эхний үзэлтэд л нэмнэ (хуурамч түлхүүрээр хүснэгт дүүргэх боломжгүй).
 */
import { createHmac } from 'node:crypto'

import { sql } from '@payloadcms/db-postgres'
import type { Payload } from 'payload'

export const PER_VISITOR_DAY = 300

export type StatKind = 'total' | 'path' | 'country' | 'device' | 'referrer'
export type Device = 'mobile' | 'tablet' | 'desktop'

const BOT_RE =
  /bot|crawl|spider|slurp|scrap|preview|fetch|headless|lighthouse|pagespeed|pingdom|uptime|monitor|curl|wget|python|axios|httpclient|okhttp|go-http|java\/|node|facebookexternalhit|embedly|whatsapp|telegram|discord|slack|zgrab|nmap/i

export const isBot = (ua: string | null | undefined): boolean =>
  !ua || ua.length < 20 || BOT_RE.test(ua)

export function deviceOf(ua: string): Device {
  if (/iPad|Tablet|PlayBook|Silk|(Android(?!.*Mobile))/i.test(ua)) return 'tablet'
  if (/Mobi|iPhone|iPod|Android|Windows Phone/i.test(ua)) return 'mobile'
  return 'desktop'
}

/** Улаанбаатарын цагаар YYYY-MM-DD. */
export function statDay(date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Ulaanbaatar',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date)
}

/** ISO 3166 хоёр үсэг (Vercel-ийн x-vercel-ip-country), эс бөгөөс '??'. */
export const countryOf = (v: string | null | undefined): string =>
  v && /^[A-Z]{2}$/.test(v) ? v : '??'

/** Эх сурвалжийн домэйн: www., l., m. угтваргүй, зөвхөн a-z0-9.-; өөрийн домэйн бол null. */
export function referrerOf(raw: unknown, ownHost: string): string | null {
  if (typeof raw !== 'string' || !raw) return null
  const h = raw.toLowerCase().trim()
  if (h.length > 100 || !/^[a-z0-9.-]+\.[a-z]{2,}$/.test(h)) return null
  const host = h.replace(/^(www|l|lm|m|mobile)\./, '')
  if (host === ownHost.replace(/^www\./, '')) return null
  if (host === 't.co') return 'x.com'
  if (/^(?:[a-z]+\.)?google\.[a-z.]+$/.test(host)) return 'google'
  return host.slice(0, 60)
}

const SLUG = '[a-z0-9]+(?:-[a-z0-9]+)*'
const PATH_RE = new RegExp(`^(?:/en)?(?:/|/(work|notes)(?:/(${SLUG}))?|/contact|/(${SLUG}))$`)

export type KnownSlugs = { projects: Set<string>; notes: Set<string>; pages: Set<string> }

/**
 * Зам нь нийтийн, нийтлэгдсэн хуудас бол хэвийн хэлбэрээр ('/en' ба төгсгөлийн '/'-гүй), эс бөгөөс null.
 * Хэлний хувилбарыг ялгахгүй slug-аар шалгана (англи орчуулгагүй бол нүүр хуудас руу шилждэг).
 */
export function normalizePath(raw: unknown, known: KnownSlugs): string | null {
  if (typeof raw !== 'string' || raw.length > 140) return null
  const path = raw.length > 1 ? raw.replace(/\/+$/, '') : raw
  const m = PATH_RE.exec(path)
  if (!m) return null
  const [, section, slug, page] = m
  if (section === 'work' && slug && !known.projects.has(slug)) return null
  if (section === 'notes' && slug && !known.notes.has(slug)) return null
  if (page && page !== 'en' && !known.pages.has(page)) return null
  return path
}

/** Өдрийн давхардаагүй зочны hash: өдөр бүр өөр (өдөр нь давсны хэсэг), IP хадгалахгүй. */
export function visitorHash(
  day: string,
  ip: string,
  ua: string,
  secret = process.env.PAYLOAD_SECRET || '',
) {
  return createHmac('sha256', secret).update(`stat:${day}:${ip}:${ua}`).digest('hex').slice(0, 32)
}

export type Hit = {
  day: string
  hash: string
  path: string
  country: string
  device: Device
  referrer: string | null
}

type Rows<T> = { rows: T[] }
const db = (payload: Payload) =>
  (payload.db as unknown as { drizzle: { execute: <T>(q: unknown) => Promise<Rows<T>> } }).drizzle

/** Нэг үзэлтийг тоолно. Буцаах: 'counted' | 'capped' (зочны өдрийн хязгаар). */
export async function recordHit(payload: Payload, hit: Hit): Promise<'counted' | 'capped'> {
  const d = db(payload)
  const { rows } = await d.execute<{ views: string | number }>(sql`
    INSERT INTO "stat_visitors" ("day", "hash", "views") VALUES (${hit.day}, ${hit.hash}, 1)
    ON CONFLICT ("day", "hash") DO UPDATE SET "views" = "stat_visitors"."views" + 1
    RETURNING "views"`)
  const views = Number(rows[0]?.views ?? 1)
  if (views > PER_VISITOR_DAY) return 'capped'

  const items: [StatKind, string][] = [
    ['total', 'views'],
    ['path', hit.path],
  ]
  if (views === 1) {
    items.push(['total', 'visitors'], ['country', hit.country], ['device', hit.device])
    if (hit.referrer) items.push(['referrer', hit.referrer])
  }
  const values = sql.join(
    items.map(([kind, key]) => sql`(${hit.day}, ${kind}, ${key}, 1)`),
    sql`, `,
  )
  await d.execute(sql`
    INSERT INTO "page_stats" ("day", "kind", "key", "views") VALUES ${values}
    ON CONFLICT ("day", "kind", "key") DO UPDATE SET "views" = "page_stats"."views" + 1`)

  // Хуучин зочны hash-ийг үе үе цэвэрлэнэ (өчигдрөөс өмнөх; нийлбэрт нөлөөлөхгүй).
  if (Math.random() < 0.02) {
    const yesterday = statDay(new Date(Date.now() - 36 * 60 * 60 * 1000))
    await d.execute(sql`DELETE FROM "stat_visitors" WHERE "day" < ${yesterday}`)
  }
  return 'counted'
}
