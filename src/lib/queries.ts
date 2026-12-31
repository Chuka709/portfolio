import 'server-only'

import config from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'

import { publicWhere } from '@/lib/pagePaths'

/**
 * Нийтийн хуудас DB-г зөвхөн build ба ISR-ийн үед уншина. Payload-ийн afterChange hook
 * 'projects' tag-ийг шинэчлэхэд л дахин уншина. Зөвхөн нийтлэгдсэн, хэрэгтэй талбарууд.
 */
export const getPublishedProjects = unstable_cache(
  async (locale: 'mn' | 'en' = 'mn') => {
    const payload = await getPayload({ config })
    const { docs } = await payload.find({
      collection: 'projects',
      locale,
      depth: 1,
      limit: 50,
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
      },
    })
    return docs
  },
  ['published-projects'],
  { tags: ['projects', 'categories'], revalidate: 60 * 60 * 24 },
)

/** «Брэнд ба SEO» (нийтийн талбар). DB түр алга бол анхдагч утга (брэнд нь чухал бус). */
export const getBrand = unstable_cache(
  async (locale: 'mn' | 'en' = 'mn') => {
    try {
      const payload = await getPayload({ config })
      return await payload.findGlobal({
        slug: 'brand',
        depth: 1,
        locale,
        // Англи SEO бөглөөгүй бол монгол текст англи хуудсанд орохгүй (кодын анхдагч орно).
        fallbackLocale: locale === 'en' ? false : undefined,
        overrideAccess: false,
      })
    } catch (error) {
      console.error('brand: анхдагч утга хэрэглэв', error)
      return null
    }
  },
  ['brand'],
  { tags: ['brand', 'media'], revalidate: 60 * 60 * 24 },
)
