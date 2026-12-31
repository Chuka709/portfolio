import 'server-only'

import config from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'

import { localePath, t, type Locale } from '@/i18n'
import { getProjectSummaries } from '@/lib/blockData'
import { getPublishedNotes } from '@/lib/notesData'
import { noFallback, pagePath, publicWhere } from '@/lib/pagePaths'
import type { SearchIndex, SearchItem } from '@/lib/search'

/** Нийтлэгдсэн CMS хуудсууд (нүүр ба «noindex»-ээс бусад): гарчиг ба зам. */
const getSearchPages = unstable_cache(
  async (locale: Locale): Promise<{ title: string; path: string }[]> => {
    const payload = await getPayload({ config })
    const { docs } = await payload.find({
      collection: 'pages',
      locale,
      ...noFallback(locale),
      depth: 0,
      limit: 200,
      overrideAccess: false,
      where: publicWhere(locale),
      select: { slug: true, title: true, seo: { noindex: true } },
    })
    return docs.flatMap((d) => {
      const path = d.slug && d.slug !== 'home' ? pagePath(d.slug) : undefined
      return d.title && path && !d.seo?.noindex ? [{ title: d.title, path }] : []
    })
  },
  ['search-pages'],
  { tags: ['pages'], revalidate: 60 * 60 * 24 },
)

/**
 * Хайлтын индекс: зөвхөн нийтийн (тухайн хэлээр нийтлэгдсэн) төсөл, тэмдэглэл, хуудас. Бүтэн текст
 * биш, гарчиг ба товч мэдээлэл л (хэдэн KB). Ноорог, нууц талбар орохгүй.
 */
export async function buildSearchIndex(locale: Locale): Promise<SearchIndex> {
  const d = t(locale)
  const L = (p: string) => localePath(locale, p)
  const [projects, notes, pages] = await Promise.all([
    getProjectSummaries(locale),
    getPublishedNotes(locale),
    getSearchPages(locale),
  ])
  const items: SearchItem[] = [
    ...projects.map(
      (p): SearchItem => ({
        k: 'p',
        t: p.title,
        d: [p.category?.name, p.summary].filter(Boolean).join(' · ') || undefined,
        h: L(`/work/${encodeURIComponent(p.slug)}`),
        x: [...(p.stack ?? []), p.year ? String(p.year) : ''].filter(Boolean).join(' ') || undefined,
      }),
    ),
    ...notes.map(
      (n): SearchItem => ({
        k: 'n',
        t: n.title,
        d: n.excerpt || n.projectName || undefined,
        h: L(`/notes/${encodeURIComponent(n.slug)}`),
        x: [n.projectName, n.category?.name].filter(Boolean).join(' ') || undefined,
      }),
    ),
    { k: 'g', t: d.work.title, d: d.work.description, h: L('/work') },
    { k: 'g', t: d.notes.metaTitle, d: d.notes.description, h: L('/notes') },
    { k: 'g', t: d.contact.metaTitle, d: d.contact.description, h: L('/contact') },
    ...pages.map((p): SearchItem => ({ k: 'g', t: p.title, h: L(p.path) })),
  ]
  return { v: 1, items }
}
