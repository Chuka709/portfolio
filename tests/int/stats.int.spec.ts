import type { Payload } from 'payload'
import { beforeAll, describe, expect, it } from 'vitest'

import { PER_VISITOR_DAY, recordHit } from '@/lib/stats/collect'
import { getStats } from '@/lib/stats/query'

import { getTestPayload } from './helpers'

let payload: Payload
const DAY = '2026-12-31'
const NOW = new Date('2026-12-31T04:00:00Z')
const base = { day: DAY, path: '/work/nomada', country: 'MN', device: 'mobile' as const }

describe('статистик: тоолох ба тайлан (DB)', () => {
  beforeAll(async () => {
    payload = await getTestPayload()
    const db = (payload.db as unknown as { pool: { query: (q: string) => Promise<unknown> } }).pool
    await db.query('DELETE FROM page_stats; DELETE FROM stat_visitors;')
  })

  it('зочин өдөрт нэг удаа, үзэлт бүр; эх сурвалж эхний үзэлтэд л', async () => {
    await recordHit(payload, { ...base, hash: 'a'.repeat(32), referrer: 'facebook.com' })
    await recordHit(payload, { ...base, hash: 'a'.repeat(32), path: '/', referrer: 'junk.example' })
    await recordHit(payload, { ...base, hash: 'b'.repeat(32), device: 'desktop', referrer: null })

    const s = await getStats(payload, 7, NOW)
    expect(s.totals).toEqual({ views: 3, visitors: 2 })
    expect(s.paths).toEqual([
      { key: '/work/nomada', value: 2 },
      { key: '/', value: 1 },
    ])
    expect(s.referrers).toEqual([{ key: 'facebook.com', value: 1 }])
    expect(s.countries).toEqual([{ key: 'MN', value: 2 }])
    expect(s.devices.map((d) => d.key).sort()).toEqual(['desktop', 'mobile'])
    expect(s.daily).toHaveLength(7)
    expect(s.daily.at(-1)).toEqual({ day: DAY, views: 3, visitors: 2 })
    expect(s.previous).toEqual({ views: 0, visitors: 0 })
  })

  it('нэг зочны өдрийн хязгаараас хэтэрсэн үзэлтийг тоолохгүй', async () => {
    const db = (
      payload.db as unknown as { pool: { query: (q: string, v: unknown[]) => Promise<unknown> } }
    ).pool
    await db.query('INSERT INTO stat_visitors (day, hash, views) VALUES ($1, $2, $3)', [
      DAY,
      'c'.repeat(32),
      PER_VISITOR_DAY,
    ])
    expect(await recordHit(payload, { ...base, hash: 'c'.repeat(32), referrer: null })).toBe(
      'capped',
    )
    expect((await getStats(payload, 7, NOW)).totals.views).toBe(3)
  })
})
