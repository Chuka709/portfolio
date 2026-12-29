import type { MetadataRoute } from 'next'

import { getBrand } from '@/lib/queries'

/**
 * /robots.txt — нээлт хүртэл (Брэнд ба SEO → noindex асаалттай) бүх хайлтын ботод хаалттай.
 * Нээсний дараа админ, API, урьдчилан харахыг хаагаад sitemap-ийг заана.
 */
export const revalidate = 86400

export default async function robots(): Promise<MetadataRoute.Robots> {
  const base = (process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000').replace(/\/$/, '')
  if ((await getBrand())?.seo?.noindex !== false) {
    return { rules: [{ userAgent: '*', disallow: '/' }] }
  }
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: ['/admin', '/api/', '/preview/', '/design-system'] },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  }
}
