import 'server-only'

import config from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'

import { type Locale, noFallback, publicWhere } from '@/lib/pagePaths'
import type { Project } from '@/payload-types'

/**
 * Кейс хуудасны өгөгдөл: зөвхөн нийтлэгдсэн төсөл, depth 1 (медиа, ангилал, тэмдэглэл).
 * Нийтийн хуудас DB-г зөвхөн build ба ISR-ийн үед уншина; tag-аар шинэчлэгдэнэ.
 */
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export const getPublishedProject = unstable_cache(
  async (slug: string, locale: Locale): Promise<Project | null> => {
    if (!SLUG_RE.test(slug)) return null
    const payload = await getPayload({ config })
    const { docs } = await payload.find({
      collection: 'projects',
      locale,
      ...noFallback(locale),
      depth: 1,
      limit: 1,
      overrideAccess: false,
      where: { slug: { equals: slug }, ...publicWhere(locale) },
      populate: {
        // Холбоотой тэмдэглэлээс зөвхөн жагсаалтад хэрэгтэйг.
        posts: { title: true, slug: true, publishedAt: true, _status: true, publishEn: true },
      },
    })
    const p = docs[0] as Project | undefined
    // Англид: нэр, товч тайлбаргүй бол орчуулаагүй гэж үзнэ.
    return p?.title && p.summary ? p : null
  },
  ['published-project'],
  { tags: ['projects', 'categories', 'media', 'posts'], revalidate: 60 * 60 * 24 },
)

export { formatPeriod } from '@/lib/siteHelpers'
