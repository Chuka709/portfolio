import type { Locale } from '@/lib/pagePaths'

/** Админд «Брэнд ба SEO» бөглөөгүй үеийн сайтын гарчиг, тайлбар (root layout, хуваалцах зураг). */
export const SITE_DEFAULTS: Record<Locale, { title: string; description: string }> = {
  mn: {
    title: 'Chuka',
    description: 'Миний бүтээсэн төслүүд: систем, газрын зураг, тоглоом, ном, контент.',
  },
  en: {
    title: 'Chuka',
    description: 'Projects I have built: systems, maps, games, books and content.',
  },
}
