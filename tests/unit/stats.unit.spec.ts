import { describe, expect, it } from 'vitest'

import { STATS_ENDPOINT, STATS_SCRIPT, statsEnabled } from '@/lib/stats/beacon'
import {
  countryOf,
  deviceOf,
  isBot,
  normalizePath,
  referrerOf,
  statDay,
  visitorHash,
} from '@/lib/stats/collect'
import { bucket, change, daysBetween, periodOf, rangeOf } from '@/lib/stats/query'

const known = {
  projects: new Set(['nomada']),
  notes: new Set(['supabase-free-tier']),
  pages: new Set(['about']),
}
const CHROME =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36'
const IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148'

describe('статистик: цуглуулга', () => {
  it('зөвхөн нийтлэгдсэн хуудасны зам (бусдыг хаяна)', () => {
    for (const p of [
      '/',
      '/work',
      '/work/nomada',
      '/notes/supabase-free-tier',
      '/contact',
      '/about',
    ])
      expect(normalizePath(p, known), p).toBe(p)
    expect(normalizePath('/en', known)).toBe('/en')
    expect(normalizePath('/en/work/nomada/', known)).toBe('/en/work/nomada')
    for (const p of [
      '/work/secret-draft',
      '/random-junk',
      '/admin',
      '/api/users',
      '/work/a/b',
      '/WORK',
      '//evil.com',
      '/notes/x?y',
      'x'.repeat(200),
      42,
      null,
    ])
      expect(normalizePath(p, known), String(p)).toBeNull()
  })

  it('бот, хоосон хөтчийг алгасна; төхөөрөмж', () => {
    expect(isBot(CHROME)).toBe(false)
    expect(isBot(IPHONE)).toBe(false)
    for (const ua of [
      '',
      'curl/8.0',
      'Googlebot/2.1',
      'facebookexternalhit/1.1',
      CHROME + ' HeadlessChrome',
    ])
      expect(isBot(ua), ua).toBe(true)
    expect(deviceOf(CHROME)).toBe('desktop')
    expect(deviceOf(IPHONE)).toBe('mobile')
    expect(deviceOf('Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X) AppleWebKit/605.1.15')).toBe(
      'tablet',
    )
  })

  it('эх сурвалж: домэйн л, өөрийн домэйн ба буруу утгыг хаяна', () => {
    expect(referrerOf('l.facebook.com', 'munkhly.com')).toBe('facebook.com')
    expect(referrerOf('www.google.mn', 'munkhly.com')).toBe('google')
    expect(referrerOf('t.co', 'munkhly.com')).toBe('x.com')
    expect(referrerOf('www.munkhly.com', 'munkhly.com')).toBeNull()
    expect(referrerOf('<script>', 'munkhly.com')).toBeNull()
    expect(referrerOf('localhost', 'munkhly.com')).toBeNull()
    expect(referrerOf(123, 'munkhly.com')).toBeNull()
  })

  it('улс ISO хоёр үсэг, бусад ??', () => {
    expect(countryOf('MN')).toBe('MN')
    expect(countryOf('mn')).toBe('??')
    expect(countryOf(null)).toBe('??')
  })

  it('зочны hash өдөр бүр өөр, IP агуулахгүй', () => {
    const a = visitorHash('2026-12-31', '203.0.113.5', CHROME, 's')
    expect(a).toHaveLength(32)
    expect(a).not.toContain('203')
    expect(visitorHash('2027-01-01', '203.0.113.5', CHROME, 's')).not.toBe(a)
    expect(visitorHash('2026-12-31', '203.0.113.5', CHROME, 's')).toBe(a)
  })

  it('өдөр Улаанбаатарын цагаар', () => {
    expect(statDay(new Date('2026-12-31T17:00:00Z'))).toBe('2027-01-01')
    expect(statDay(new Date('2026-12-31T15:59:00Z'))).toBe('2026-12-31')
  })
})

describe('статистик: beacon', () => {
  it('өөрийн домэйн, cookie-гүй, prerender-ийг хүлээнэ', () => {
    expect(STATS_ENDPOINT).toBe('/api/pv')
    expect(STATS_SCRIPT).not.toMatch(/https?:|cookie|localStorage/)
    expect(STATS_SCRIPT).toContain('prerenderingchange')
    expect(STATS_SCRIPT).toContain('webdriver')
    expect(statsEnabled({ NODE_ENV: 'production' })).toBe(true)
    expect(statsEnabled({ NODE_ENV: 'production', STATS_DISABLED: 'true' })).toBe(false)
    expect(statsEnabled({ NODE_ENV: 'development' })).toBe(false)
  })

  it('харсан хуудсыг л илгээнэ (prerender, webdriver)', () => {
    const sent: string[] = []
    const run = (prerendering: boolean, webdriver = false) => {
      const listeners: Record<string, () => void> = {}
      const doc = {
        prerendering,
        referrer: 'https://l.facebook.com/x',
        addEventListener: (t: string, f: () => void) => (listeners[t] = f),
      }
      const nav = { webdriver, sendBeacon: (_u: string, b: Blob) => sent.push(String(b.size)) }
      new Function('document', 'navigator', 'location', STATS_SCRIPT)(doc, nav, {
        host: 'munkhly.com',
        pathname: '/work/nomada',
      })
      return listeners
    }
    run(false)
    expect(sent).toHaveLength(1)
    const l = run(true)
    expect(sent).toHaveLength(1)
    l.prerenderingchange()
    expect(sent).toHaveLength(2)
    run(false, true)
    expect(sent).toHaveLength(2)
  })
})

describe('статистик: тайлан', () => {
  it('хугацаа, өмнөх үе, хоосон өдрүүд', () => {
    expect(rangeOf('7')).toBe(7)
    expect(rangeOf('999')).toBe(30)
    expect(rangeOf(undefined)).toBe(30)
    const p = periodOf(7, new Date('2026-12-31T04:00:00Z'))
    expect(p).toEqual({
      from: '2026-12-25',
      to: '2026-12-31',
      prevFrom: '2026-12-18',
      prevTo: '2026-12-24',
    })
    expect(daysBetween('2026-12-30', '2027-01-02')).toEqual([
      '2026-12-30',
      '2026-12-31',
      '2027-01-01',
      '2027-01-02',
    ])
  })

  it('өөрчлөлт, бүлэглэлт', () => {
    expect(change(150, 100)).toBe(50)
    expect(change(5, 0)).toBeNull()
    const daily = daysBetween('2026-01-01', '2026-01-09').map((day) => ({
      day,
      views: 1,
      visitors: 1,
    }))
    expect(bucket(daily, 30)).toHaveLength(9)
    expect(bucket(daily, 90)).toEqual([
      { day: '2026-01-01', views: 3, visitors: 3 },
      { day: '2026-01-04', views: 3, visitors: 3 },
      { day: '2026-01-07', views: 3, visitors: 3 },
    ])
  })
})
