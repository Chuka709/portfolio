import type { CategoryColors } from '@/lib/ui'

/** CMS-ийн ангиллаас бүрэлдэхүүн хэсэгт хэрэгтэй хэсэг. */
export type CategoryRef = CategoryColors & {
  slug: string
  name: string
}
