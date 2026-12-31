import 'server-only'

import config from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'

import type { NoteSummary } from '@/components/ui/NoteRow'
import type { ProjectSummary } from '@/components/ui/ProjectCard'
import type { CategoryRef } from '@/components/ui/types'
import { type Locale, noFallback, publicWhere } from '@/lib/pagePaths'
import type { Category, Media, Project } from '@/payload-types'

/**
 * Блокуудад хэрэгтэй нийтлэгдсэн өгөгдөл. Зөвхөн нийтлэгдсэн, зөвхөн хэрэгтэй талбар
 * (select) уншина; tag-аар кэшлэнэ, админаас өөрчлөхөд шинэчлэгдэнэ.
 */
const media = (m: number | Media | null | undefined) =>
  m && typeof m === 'object' ? { url: m.sizes?.card?.url ?? m.url ?? null, alt: m.alt } : null

const category = (c: number | Category | null | undefined): CategoryRef | null =>
  c && typeof c === 'object'
    ? {
        slug: c.slug,
        name: c.name,
        color: c.color,
        background: c.background,
        textColor: c.textColor,
      }
    : null

/** Эхний бөглөсөн «Үр дүн» мөр (карт, жагсаалтад). */
function headlineResult(results: Project['results']): ProjectSummary['result'] {
  const r = (results ?? []).find((x) => x.value?.trim() && x.label?.trim())
  return r ? { value: r.value, label: r.label } : null
}

export function toProjectSummary(p: Project, index: number): ProjectSummary {
  return {
    slug: p.slug,
    number: String(index + 1).padStart(2, '0'),
    title: p.title,
    summary: p.summary,
    year: p.periodStart ? new Date(p.periodStart).getUTCFullYear() : null,
    status: p.status,
    stack: (p.stack ?? []).map((s) => s.label),
    category: category(p.category),
    image: media(p.cardImage) ?? media(p.cover),
    result: headlineResult(p.results),
  }
}

export const getProjectSummaries = unstable_cache(
  async (locale: Locale) => {
    const payload = await getPayload({ config })
    const { docs } = await payload.find({
      collection: 'projects',
      locale,
      ...noFallback(locale),
      depth: 1,
      limit: 100,
      sort: 'order',
      overrideAccess: false,
      where: publicWhere(locale),
      select: {
        title: true,
        slug: true,
        summary: true,
        status: true,
        category: true,
        featured: true,
        periodStart: true,
        stack: true,
        cover: true,
        cardImage: true,
        results: true,
      },
    })
    // Англид: орчуулаагүй (нэр, товч тайлбаргүй) төслийг харуулахгүй.
    return (docs as Project[])
      .filter((p) => p.title && p.summary)
      .map((p, i) => ({
        ...toProjectSummary(p, i),
        id: p.id,
        featured: !!p.featured,
      }))
  },
  ['block-projects'],
  { tags: ['projects', 'categories', 'media'], revalidate: 60 * 60 * 24 },
)

export const getLatestNotes = unstable_cache(
  async (locale: Locale, count: number): Promise<NoteSummary[]> => {
    const payload = await getPayload({ config })
    const { docs } = await payload.find({
      collection: 'posts',
      locale,
      ...noFallback(locale),
      depth: 0,
      limit: Math.min(Math.max(count, 1), 6),
      sort: '-publishedAt',
      overrideAccess: false,
      where: { ...publicWhere(locale), publishedAt: { exists: true } },
      select: { title: true, slug: true, excerpt: true, publishedAt: true },
    })
    return docs
      .filter((d) => d.title)
      .map((d) => ({
        slug: d.slug,
        title: d.title,
        excerpt: d.excerpt,
        publishedAt: d.publishedAt as string,
      }))
  },
  ['block-notes'],
  { tags: ['posts'], revalidate: 60 * 60 * 24 },
)

/** Ангиллууд дарааллаар (Төслүүд хуудасны бүлэг, шүүлтүүр). */
export const getCategories = unstable_cache(
  async (locale: Locale): Promise<(CategoryRef & { id: number })[]> => {
    const payload = await getPayload({ config })
    const { docs } = await payload.find({
      collection: 'categories',
      locale,
      depth: 0,
      limit: 50,
      sort: 'order',
      overrideAccess: false,
      select: { name: true, slug: true, color: true, background: true, textColor: true },
    })
    return docs.map((c) => ({ id: c.id, ...category(c as Category)! }))
  },
  ['categories'],
  { tags: ['categories'], revalidate: 60 * 60 * 24 },
)
