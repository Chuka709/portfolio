import type { Metadata } from 'next'

import { getBrand } from '@/lib/queries'
import type { Media } from '@/payload-types'

type Seo =
  | {
      title?: string | null
      description?: string | null
      ogImage?: number | Media | null
      noindex?: boolean | null
    }
  | null
  | undefined

const ogOf = (m: number | Media | null | undefined) =>
  m && typeof m === 'object' && m.url
    ? [{ url: m.sizes?.og?.url ?? m.url, width: 1200, height: 630, alt: m.alt }]
    : undefined

/**
 * Хуудас бүрийн metadata (зөвхөн серверт). Гарчиг, тайлбар, хуваалцах зураг CMS-ээс, canonical нь өөрийн зам.
 * noindex: хуудсанд асаавал л нэмж хаана; сайтын анхдагч (нээлт хүртэл noindex)-ийг layout тавина,
 * энд түүнийг сулруулахгүй.
 */
export async function pageMetadata({
  locale = 'mn',
  seo,
  title,
  description,
  path,
  ogImage,
  languages,
}: {
  locale?: 'mn' | 'en'
  seo?: Seo
  title?: string | null
  description?: string | null
  path: string
  ogImage?: number | Media | null
  /** hreflang: хоёр хэл хоёулаа байгаа үед л (орчуулаагүй хуудсыг заахгүй). */
  languages?: { mn?: string; en?: string }
}): Promise<Metadata> {
  const t = seo?.title || title || undefined
  const d = seo?.description || description || undefined
  // Next.js openGraph-ийг бүхэлд нь солидог тул сайтын анхдагч зургийг энд дахин өгнө.
  const images = ogOf(seo?.ogImage) ?? ogOf(ogImage) ?? ogOf((await getBrand(locale))?.seo?.ogImage)
  return {
    ...(t ? { title: t } : {}),
    ...(d ? { description: d } : {}),
    alternates: {
      canonical: path,
      ...(languages?.mn && languages?.en
        ? { languages: { mn: languages.mn, en: languages.en, 'x-default': languages.mn } }
        : {}),
    },
    openGraph: {
      ...(t ? { title: t } : {}),
      ...(d ? { description: d } : {}),
      url: path,
      ...(images ? { images } : {}),
    },
    ...(seo?.noindex ? { robots: { index: false, follow: false } } : {}),
  }
}
