import type { Locale } from '@/lib/pagePaths'

/**
 * Автомат хуваалцах зургийн зам (app/og/[locale]/[...path]). Харьцангуй; metadataBase бүтэн болгоно.
 * ogPath('mn', 'work', 'nomada') → '/og/mn/work/nomada'
 */
export const ogPath = (locale: Locale, ...parts: string[]) => `/og/${locale}/${parts.join('/')}`
