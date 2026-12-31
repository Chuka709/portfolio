import { sql } from '@payloadcms/db-postgres'
import type { Payload } from 'payload'

import { statDay } from './collect'

/** Админы «Статистик» хуудасны өгөгдөл (зөвхөн серверт, нэвтэрсэн ажилтанд). */
export const RANGES = [7, 30, 90, 365] as const
export type Range = (typeof RANGES)[number]

export const rangeOf = (v: unknown): Range => {
  const n = Number(Array.isArray(v) ? v[0] : v)
  return (RANGES as readonly number[]).includes(n) ? (n as Range) : 30
}

const DAY_MS = 24 * 60 * 60 * 1000

/** [эхлэл, төгсгөл] өдрүүд (төгсгөл = өнөөдөр, УБ цаг), өмнөх ижил урттай үе. */
export function periodOf(range: Range, now = new Date()) {
  const to = statDay(now)
  const from = statDay(new Date(now.getTime() - (range - 1) * DAY_MS))
  const prevTo = statDay(new Date(now.getTime() - range * DAY_MS))
  const prevFrom = statDay(new Date(now.getTime() - (2 * range - 1) * DAY_MS))
  return { from, to, prevFrom, prevTo }
}

/** from..to хоорондох бүх өдөр (хоосон өдрийг 0-ээр дүүргэхэд). */
export function daysBetween(from: string, to: string): string[] {
  const out: string[] = []
  const end = Date.parse(`${to}T00:00:00Z`)
  for (let t = Date.parse(`${from}T00:00:00Z`); t <= end; t += DAY_MS) {
    out.push(new Date(t).toISOString().slice(0, 10))
  }
  return out
}

export type Totals = { views: number; visitors: number }
export type DayPoint = { day: string; views: number; visitors: number }
export type Row = { key: string; value: number }

export type Stats = {
  range: Range
  from: string
  to: string
  totals: Totals
  previous: Totals
  daily: DayPoint[]
  paths: Row[]
  countries: Row[]
  devices: Row[]
  referrers: Row[]
}

type Rows<T> = { rows: T[] }
const exec = <T>(payload: Payload, q: unknown) =>
  (
    payload.db as unknown as { drizzle: { execute: <R>(q: unknown) => Promise<Rows<R>> } }
  ).drizzle.execute<T>(q)

const n = (v: unknown) => Number(v) || 0

async function totals(payload: Payload, from: string, to: string): Promise<Totals> {
  const { rows } = await exec<{ key: string; v: string }>(
    payload,
    sql`SELECT "key", SUM("views") AS v FROM "page_stats"
        WHERE "kind" = 'total' AND "day" BETWEEN ${from} AND ${to} GROUP BY "key"`,
  )
  const get = (k: string) => n(rows.find((r) => r.key === k)?.v)
  return { views: get('views'), visitors: get('visitors') }
}

async function top(payload: Payload, kind: string, from: string, to: string, limit: number) {
  const { rows } = await exec<{ key: string; v: string }>(
    payload,
    sql`SELECT "key", SUM("views") AS v FROM "page_stats"
        WHERE "kind" = ${kind} AND "day" BETWEEN ${from} AND ${to}
        GROUP BY "key" ORDER BY v DESC, "key" LIMIT ${limit}`,
  )
  return rows.map((r) => ({ key: r.key, value: n(r.v) }))
}

export async function getStats(payload: Payload, range: Range, now = new Date()): Promise<Stats> {
  const { from, to, prevFrom, prevTo } = periodOf(range, now)
  const [cur, prev, dailyRows, paths, countries, devices, referrers] = await Promise.all([
    totals(payload, from, to),
    totals(payload, prevFrom, prevTo),
    exec<{ day: string; key: string; v: string }>(
      payload,
      sql`SELECT "day", "key", "views" AS v FROM "page_stats"
          WHERE "kind" = 'total' AND "day" BETWEEN ${from} AND ${to}`,
    ),
    top(payload, 'path', from, to, 12),
    top(payload, 'country', from, to, 8),
    top(payload, 'device', from, to, 3),
    top(payload, 'referrer', from, to, 8),
  ])
  const byDay = new Map<string, DayPoint>()
  for (const r of dailyRows.rows) {
    const p = byDay.get(r.day) ?? { day: r.day, views: 0, visitors: 0 }
    if (r.key === 'views') p.views = n(r.v)
    if (r.key === 'visitors') p.visitors = n(r.v)
    byDay.set(r.day, p)
  }
  const daily = daysBetween(from, to).map((day) => byDay.get(day) ?? { day, views: 0, visitors: 0 })
  return { range, from, to, totals: cur, previous: prev, daily, paths, countries, devices, referrers }
}

/** Өмнөх үетэй харьцуулсан өөрчлөлт (%), өмнөх нь 0 бол null. */
export const change = (cur: number, prev: number): number | null =>
  prev > 0 ? Math.round(((cur - prev) / prev) * 100) : null

/** 7 хоног ба түүнээс урт үеийг долоо хоногоор нэгтгэнэ (90, 365 хоногт график уншигдахуйц). */
export function bucket(daily: DayPoint[], range: Range): DayPoint[] {
  const size = range >= 365 ? 7 : range >= 90 ? 3 : 1
  if (size === 1) return daily
  const out: DayPoint[] = []
  for (let i = 0; i < daily.length; i += size) {
    const chunk = daily.slice(i, i + size)
    out.push({
      day: chunk[0].day,
      views: chunk.reduce((s, d) => s + d.views, 0),
      visitors: chunk.reduce((s, d) => s + d.visitors, 0),
    })
  }
  return out
}
