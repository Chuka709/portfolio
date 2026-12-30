import type { Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { importInitialContent } from '../../scripts/content/import'
import { ABOUT_PAGE, INITIAL_PROJECTS } from '../../scripts/content/initial-content'

import { getTestPayload, resetDb } from './helpers'

let payload: Payload

const CATEGORIES = [
  { slug: 'system', name: 'Систем', color: '#2348E8', background: '#E3E8FD' },
  {
    slug: 'map',
    name: 'Газрын зураг',
    color: '#1F7A4D',
    background: '#DDEDE3',
    textColor: '#1C7046',
  },
  { slug: 'game', name: 'Тоглоом', color: '#D9412B', background: '#F8E1DC', textColor: '#A82E1B' },
  {
    slug: 'content',
    name: 'Ном, контент',
    color: '#B7791F',
    background: '#F4E8D2',
    textColor: '#8A5A12',
  },
]

/** Админы маягтын тэмдэгтийн хязгаар (src/collections/Projects.ts). */
const LIMITS = {
  title: 60,
  summary: 140,
  role: 120,
  audience: 120,
  solved: 160,
  myPart: 120,
  long: 600,
  architecture: 800,
}

describe('Анхны агуулгын импорт', () => {
  beforeAll(async () => {
    payload = await getTestPayload()
    await resetDb(payload)
    for (const c of CATEGORIES) {
      const { totalDocs } = await payload.count({
        collection: 'categories',
        where: { slug: { equals: c.slug } },
        overrideAccess: true,
      })
      if (!totalDocs)
        await payload.create({ collection: 'categories', data: c, overrideAccess: true })
    }
  })

  afterAll(async () => {
    await resetDb(payload)
  })

  it('агуулга админы хязгаарт багтана', () => {
    expect(INITIAL_PROJECTS).toHaveLength(9)
    expect(new Set(INITIAL_PROJECTS.map((p) => p.slug)).size).toBe(9)
    expect(INITIAL_PROJECTS.filter((p) => p.featured).length).toBeLessThanOrEqual(3)
    for (const p of INITIAL_PROJECTS) {
      const m = p.mn
      expect(p.slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
      for (const [v, max] of [
        [m.title, LIMITS.title],
        [p.en.title, LIMITS.title],
        [m.summary, LIMITS.summary],
        [p.en.summary, LIMITS.summary],
        [m.role, LIMITS.role],
        [m.brief.audience, LIMITS.audience],
        [m.brief.solved, LIMITS.solved],
        [m.brief.myPart, LIMITS.myPart],
        [m.problem, LIMITS.long],
        [m.solution, LIMITS.long],
        [m.lessons ?? '', LIMITS.long],
        [m.architecture ?? '', LIMITS.architecture],
      ] as const) {
        expect(v.length, `${p.slug}: ${v.slice(0, 30)}`).toBeLessThanOrEqual(max)
      }
      expect(p.stack.length).toBeGreaterThanOrEqual(1)
      expect(p.stack.length).toBeLessThanOrEqual(8)
      expect(p.stack.every((s) => s.length <= 32)).toBe(true)
      expect(m.features.length).toBeGreaterThanOrEqual(3)
      expect(m.features.length).toBeLessThanOrEqual(6)
      expect(m.features.every((f) => f.title.length <= 60 && f.text.length <= 240)).toBe(true)
      expect((m.results ?? []).every((r) => r.value.length <= 20 && r.label.length <= 80)).toBe(
        true,
      )
    }
  })

  it('9 төсөл, «Миний тухай»-г ноорог болгон оруулна', async () => {
    const report = await importInitialContent(payload)
    expect(report.created).toHaveLength(10)
    expect(report.skipped).toHaveLength(0)

    const all = await payload.find({
      collection: 'projects',
      draft: true,
      limit: 20,
      depth: 0,
      overrideAccess: true,
    })
    expect(all.totalDocs).toBe(9)
    expect(all.docs.every((d) => d._status === 'draft')).toBe(true)

    // Нийтэд юу ч харагдахгүй.
    const pub = await payload.find({ collection: 'projects', overrideAccess: false, depth: 0 })
    expect(pub.totalDocs).toBe(0)
    const pubPages = await payload.find({ collection: 'pages', overrideAccess: false, depth: 0 })
    expect(pubPages.totalDocs).toBe(0)

    const nomada = all.docs.find((d) => d.slug === 'nomada')!
    const en = await payload.findByID({
      collection: 'projects',
      id: nomada.id,
      locale: 'en',
      fallbackLocale: false,
      draft: true,
      depth: 0,
      overrideAccess: true,
    })
    expect(en.title).toBe('Nomada')
    expect(en.summary).toBe('Multi-tenant SaaS platform for GPS vehicle tracking')
    const mn = await payload.findByID({
      collection: 'projects',
      id: nomada.id,
      locale: 'mn',
      draft: true,
      depth: 0,
      overrideAccess: true,
    })
    expect(mn.summary).toBe(INITIAL_PROJECTS[0].mn.summary)
    expect(mn.brief?.audience).toBe(INITIAL_PROJECTS[0].mn.brief.audience)
    expect(mn.features).toHaveLength(INITIAL_PROJECTS[0].mn.features.length)

    const pages = await payload.find({
      collection: 'pages',
      where: { slug: { equals: 'about' } },
      draft: true,
      depth: 0,
      overrideAccess: true,
    })
    expect(pages.totalDocs).toBe(1)
    const page = pages.docs[0]
    expect(page._status).toBe('draft')
    const pageMn = await payload.findByID({
      collection: 'pages',
      id: page.id,
      locale: 'mn',
      draft: true,
      depth: 0,
      overrideAccess: true,
    })
    const pageEn = await payload.findByID({
      collection: 'pages',
      id: page.id,
      locale: 'en',
      fallbackLocale: false,
      draft: true,
      depth: 0,
      overrideAccess: true,
    })
    expect(pageMn.layout).toHaveLength(4)
    expect(pageEn.layout).toHaveLength(4)
    const heading = (l: unknown) => (l as { heading?: string }).heading
    expect(heading(pageMn.layout?.[1])).toBe(ABOUT_PAGE.mn.build.heading)
    expect(heading(pageEn.layout?.[1])).toBe(ABOUT_PAGE.en.build.heading)
    expect(pageMn.title).toBe('Миний тухай')
    expect(pageEn.title).toBe('About')
  })

  it('давтан ажиллуулахад давхардахгүй', async () => {
    const report = await importInitialContent(payload)
    expect(report.created).toHaveLength(0)
    expect(report.skipped).toHaveLength(10)
    const { totalDocs } = await payload.count({ collection: 'projects', overrideAccess: true })
    expect(totalDocs).toBe(9)
    const pages = await payload.count({ collection: 'pages', overrideAccess: true })
    expect(pages.totalDocs).toBe(1)
  })
})
