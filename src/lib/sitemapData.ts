import 'server-only'

import config from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'

import { type Locale, noFallback, pagePath } from '@/lib/pagePaths'

/** path нь угтваргүй (монгол) зам; locales нь тухайн хэлээр орчуулагдсан эсэх. */
export type SitemapItem = { path: string; lastModified?: string; locales: Locale[] }

async function loadLocale(locale: Locale) {
  const payload = await getPayload({ config })
  const published = { _status: { equals: 'published' } } as const
  const common = { depth: 0, overrideAccess: false, locale, ...noFallback(locale) } as const
  const [pages, projects, posts] = await Promise.all([
    payload.find({
      ...common,
      collection: 'pages',
      limit: 500,
      where: published,
      select: { slug: true, title: true, updatedAt: true, seo: { noindex: true } },
    }),
    payload.find({
      ...common,
      collection: 'projects',
      limit: 500,
      where: published,
      select: { slug: true, title: true, summary: true, updatedAt: true },
    }),
    payload.find({
      ...common,
      collection: 'posts',
      limit: 1000,
      where: { ...published, publishedAt: { exists: true } },
      select: { slug: true, title: true, updatedAt: true },
    }),
  ])
  const out: { path: string; lastModified?: string; noindex?: boolean }[] = []
  for (const p of pages.docs) {
    const path = p.slug ? pagePath(p.slug) : undefined
    if (path && p.title) out.push({ path, lastModified: p.updatedAt, noindex: !!p.seo?.noindex })
  }
  for (const p of projects.docs)
    if (p.title && p.summary)
      out.push({ path: `/work/${encodeURIComponent(p.slug)}`, lastModified: p.updatedAt })
  for (const p of posts.docs)
    if (p.title)
      out.push({ path: `/notes/${encodeURIComponent(p.slug)}`, lastModified: p.updatedAt })
  return out
}

/**
 * Sitemap-ийн өгөгдөл: зөвхөн нийтлэгдсэн, «noindex» тэмдэглээгүй хуудас, төсөл, тэмдэглэл.
 * Англи хувилбарыг зөвхөн орчуулсан үед (монгол руу буцахгүй). Зөвхөн зам ба огноо уншина (select).
 */
export const getSitemapItems = unstable_cache(
  async (): Promise<SitemapItem[]> => {
    const [mn, en] = await Promise.all([loadLocale('mn'), loadLocale('en')])
    const byPath = new Map<string, SitemapItem>()
    for (const [locale, list] of [
      ['mn', mn],
      ['en', en],
    ] as const) {
      for (const { noindex, ...i } of list) {
        if (noindex) continue
        const prev = byPath.get(i.path)
        if (prev) prev.locales.push(locale)
        else byPath.set(i.path, { ...i, locales: [locale] })
      }
    }
    return [...byPath.values()]
  },
  ['sitemap-items-v2'],
  { tags: ['pages', 'projects', 'posts'], revalidate: 60 * 60 * 24 },
)

/**
 * Тухайн хэлээр нийтлэгдсэн хуудас, төсөл, тэмдэглэлийн замууд (угтваргүй), noindex-тэй хуудас ч орно.
 * Хэл солих товч орчуулаагүй хуудас руу (404) биш, тухайн хэсгийн жагсаалт руу хөтлөхөд хэрэглэнэ.
 */
export const getLocalizedPaths = unstable_cache(
  async (locale: Locale): Promise<string[]> => (await loadLocale(locale)).map((i) => i.path),
  ['localized-paths'],
  { tags: ['pages', 'projects', 'posts'], revalidate: 60 * 60 * 24 },
)
