import 'server-only'

import config from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'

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
      where: { _status: { equals: 'published' } },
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
