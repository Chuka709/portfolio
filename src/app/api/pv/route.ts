import config from '@payload-config'
import { getPayload } from 'payload'

import { getProjectSummaries } from '@/lib/blockData'
import { clientIp } from '@/lib/inquiry'
import { getPublishedNotes } from '@/lib/notesData'
import { getPublishedPageSlugs } from '@/lib/site'
import {
  countryOf,
  deviceOf,
  isBot,
  type KnownSlugs,
  normalizePath,
  recordHit,
  referrerOf,
  statDay,
  visitorHash,
} from '@/lib/stats/collect'

/**
 * Хуудасны үзэлт (lib/stats/beacon-ийн sendBeacon). Хариу үргэлж 204, юу ч задруулахгүй.
 * Зөвхөн өөрийн домэйноос (Sec-Fetch-Site / Origin), ботгүй, админ нэвтэрсэн бол тоолохгүй.
 */
export const dynamic = 'force-dynamic'

const done = () => new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } })

async function knownSlugs(): Promise<KnownSlugs> {
  const [projects, notes, pages] = await Promise.all([
    getProjectSummaries('mn'),
    getPublishedNotes('mn'),
    getPublishedPageSlugs('mn'),
  ])
  return {
    projects: new Set(projects.map((p) => p.slug)),
    notes: new Set(notes.map((n) => n.slug)),
    pages: new Set(pages),
  }
}

function sameOrigin(req: Request): boolean {
  const site = req.headers.get('sec-fetch-site')
  if (site) return site === 'same-origin'
  const origin = req.headers.get('origin')
  const host = req.headers.get('host')
  try {
    return !!origin && !!host && new URL(origin).host === host
  } catch {
    return false
  }
}

export async function POST(req: Request) {
  try {
    if (!sameOrigin(req)) return done()
    // Сайтын эзэн (админд нэвтэрсэн) өөрийнхөө үзэлтийг тоолуулахгүй.
    if (/(?:^|;\s*)payload-token=/.test(req.headers.get('cookie') ?? '')) return done()
    const ua = req.headers.get('user-agent') ?? ''
    if (isBot(ua)) return done()

    const text = await req.text()
    if (text.length > 512) return done()
    let body: { p?: unknown; r?: unknown }
    try {
      body = JSON.parse(text)
    } catch {
      return done()
    }
    const path = normalizePath(body.p, await knownSlugs())
    if (!path) return done()

    const host = req.headers.get('host') ?? ''
    const day = statDay()
    const payload = await getPayload({ config })
    await recordHit(payload, {
      day,
      hash: visitorHash(day, clientIp(req.headers), ua),
      path,
      country: countryOf(req.headers.get('x-vercel-ip-country')),
      device: deviceOf(ua),
      referrer: referrerOf(body.r, host.split(':')[0]),
    })
  } catch (error) {
    console.error('stats: тоолж чадсангүй', error instanceof Error ? error.name : 'unknown')
  }
  return done()
}
