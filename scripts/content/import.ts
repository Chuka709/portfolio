import type { Payload } from 'payload'

import type { Page } from '@/payload-types'

import {
  ABOUT_PAGE,
  type AboutLocale,
  INITIAL_PROJECTS,
  type InitialProject,
} from './initial-content'

export type ImportReport = { created: string[]; skipped: string[] }

/** YYYY-MM → тухайн сарын 1-ний UTC огноо. */
const monthStart = (ym: string) => new Date(`${ym}-01T00:00:00.000Z`).toISOString()

async function exists(payload: Payload, collection: 'projects' | 'pages', slug: string) {
  const { totalDocs } = await payload.count({
    collection,
    where: { slug: { equals: slug } },
    overrideAccess: true,
  })
  return totalDocs > 0
}

async function categoryIds(payload: Payload): Promise<Map<string, number>> {
  const { docs } = await payload.find({
    collection: 'categories',
    limit: 20,
    depth: 0,
    overrideAccess: true,
  })
  return new Map(docs.map((c) => [c.slug, c.id]))
}

function projectData(p: InitialProject, category: number) {
  return {
    _status: 'draft' as const,
    slug: p.slug,
    category,
    status: p.status,
    periodStart: monthStart(p.periodStart),
    order: p.order,
    featured: p.featured,
    stack: p.stack.map((label) => ({ label })),
    otherLinks: p.otherLinks ?? [],
    title: p.mn.title,
    summary: p.mn.summary,
    role: p.mn.role,
    brief: p.mn.brief,
    problem: p.mn.problem,
    solution: p.mn.solution,
    features: p.mn.features,
    architecture: p.mn.architecture,
    results: p.mn.results ?? [],
    lessons: p.mn.lessons,
  }
}

/** Блокийн анхдагч тохиргоо (админы анхдагчтай ижил). */
const settings = { animation: 'full', background: 'bg', hideOnMobile: false } as const

function aboutLayout(a: AboutLocale): NonNullable<Page['layout']> {
  return [
    {
      blockType: 'hero' as const,
      eyebrow: a.hero.eyebrow,
      title: a.hero.title,
      text: a.hero.text,
      primary: a.hero.primary,
      secondary: a.hero.secondary,
      showProjectMap: false,
      settings,
    },
    { blockType: 'now' as const, heading: a.build.heading, items: a.build.items, settings },
    { blockType: 'now' as const, heading: a.tech.heading, items: a.tech.items, settings },
    {
      blockType: 'cta' as const,
      heading: a.cta.heading,
      text: a.cta.text,
      link: a.cta.link,
      settings,
    },
  ]
}

type Row = { id?: string | null; items?: { id?: string | null }[] | null }

/** Англи хувилбарт монголын блок, мөрийн id-г хадгална (блок нь хэлгүй, текст нь хэлтэй). */
function withIds<T extends object>(layout: T[], existing: Row[]): T[] {
  return layout.map((block, i) => {
    const src = existing[i] ?? {}
    const items = (block as { items?: object[] }).items
    return {
      ...block,
      id: src.id,
      ...(items ? { items: items.map((it, j) => ({ ...it, id: src.items?.[j]?.id })) } : {}),
    }
  })
}

/**
 * 9 төсөл ба «Миний тухай» хуудсыг НООРОГ болгон оруулна. Ижил slug байвал алгасна
 * (давтан ажиллуулахад давхардахгүй, админд хийсэн засварыг дарахгүй).
 */
export async function importInitialContent(payload: Payload): Promise<ImportReport> {
  const report: ImportReport = { created: [], skipped: [] }
  const categories = await categoryIds(payload)

  for (const p of INITIAL_PROJECTS) {
    if (await exists(payload, 'projects', p.slug)) {
      report.skipped.push(`projects/${p.slug}`)
      continue
    }
    const category = categories.get(p.category)
    if (!category)
      throw new Error(`Ангилал «${p.category}» алга. Эхлээд «Анхны өгөгдөл»-ийг ажиллуулна.`)
    const doc = await payload.create({
      collection: 'projects',
      locale: 'mn',
      draft: true,
      overrideAccess: true,
      data: projectData(p, category),
    })
    await payload.update({
      collection: 'projects',
      id: doc.id,
      locale: 'en',
      draft: true,
      overrideAccess: true,
      data: { _status: 'draft', title: p.en.title, summary: p.en.summary },
    })
    report.created.push(`projects/${p.slug}`)
  }

  if (await exists(payload, 'pages', ABOUT_PAGE.slug)) {
    report.skipped.push(`pages/${ABOUT_PAGE.slug}`)
  } else {
    const page = await payload.create({
      collection: 'pages',
      locale: 'mn',
      draft: true,
      overrideAccess: true,
      data: {
        _status: 'draft',
        slug: ABOUT_PAGE.slug,
        title: ABOUT_PAGE.mn.title,
        layout: aboutLayout(ABOUT_PAGE.mn),
      },
    })
    const mn = await payload.findByID({
      collection: 'pages',
      id: page.id,
      locale: 'mn',
      draft: true,
      depth: 0,
      overrideAccess: true,
    })
    await payload.update({
      collection: 'pages',
      id: page.id,
      locale: 'en',
      draft: true,
      overrideAccess: true,
      data: {
        _status: 'draft',
        title: ABOUT_PAGE.en.title,
        layout: withIds(aboutLayout(ABOUT_PAGE.en), (mn.layout ?? []) as Row[]),
      },
    })
    report.created.push(`pages/${ABOUT_PAGE.slug}`)
  }

  return report
}
