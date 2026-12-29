import type { MetadataRoute } from 'next'

import { localePath } from '@/i18n'
import { getBrand } from '@/lib/queries'
import { getSitemapItems, type SitemapItem } from '@/lib/sitemapData'

/**
 * /sitemap.xml — нээлт хүртэл (сайт noindex) хоосон; дараа нь нийтлэгдсэн бүх хуудас.
 * Хоёр хэлээр байгаа хуудсанд hreflang (alternates) нэмнэ.
 */
export const revalidate = 86400

const STATIC_PATHS = ['/', '/work', '/notes', '/contact']

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = (process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000').replace(/\/$/, '')
  if ((await getBrand())?.seo?.noindex !== false) return []
  let items: SitemapItem[] = []
  try {
    items = await getSitemapItems()
  } catch (error) {
    if (process.env.NODE_ENV === 'production') throw error
  }
  const known = new Set(items.map((i) => i.path))
  const all: SitemapItem[] = [
    ...STATIC_PATHS.filter((p) => !known.has(p)).map((path): SitemapItem => ({
      path,
      locales: ['mn', 'en'],
    })),
    ...items,
  ]
  const url = (p: string) => (p === '/' ? `${base}/` : `${base}${p}`)
  return all.flatMap((i) => {
    const both = i.locales.includes('mn') && i.locales.includes('en')
    const alternates = both
      ? { languages: { mn: url(i.path), en: url(localePath('en', i.path)) } }
      : undefined
    return i.locales.map((locale) => ({
      url: url(localePath(locale, i.path)),
      ...(i.lastModified ? { lastModified: i.lastModified } : {}),
      ...(alternates ? { alternates } : {}),
    }))
  })
}
