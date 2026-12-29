import 'server-only'

import config from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'

import { NAV_ITEMS, NAV_ITEMS_EN } from '@/components/site/nav'
import { type Locale, noFallback } from '@/lib/pagePaths'
import { cleanLinks, type NavLinkItem } from '@/lib/siteHelpers'
import type { Page } from '@/payload-types'

/**
 * Нийтийн хуудасны header, footer, хуудасны өгөгдөл. Бүгд build/ISR үед л DB уншина,
 * tag-аар кэшлэгдэж админаас өөрчлөхөд шинэчлэгдэнэ. Зөвхөн нийтлэгдсэн, зөвхөн хэрэгтэй талбар.
 */

export type SiteChrome = {
  siteName: string
  tagline: string | null
  email: string | null
  socials: { label: string; url: string }[]
  header: NavLinkItem[]
  headerCta: NavLinkItem
  footer: NavLinkItem[]
}

const DEFAULT_NAV: Record<Locale, NavLinkItem[]> = {
  mn: NAV_ITEMS.map(({ label, href }) => ({ label, href })),
  en: NAV_ITEMS_EN.map(({ label, href }) => ({ label, href })),
}
const DEFAULT_CTA: Record<Locale, NavLinkItem> = {
  mn: { label: 'Хамтран ажиллах', href: '/contact' },
  en: { label: 'Work with me', href: '/contact' },
}

async function loadChrome(locale: Locale): Promise<SiteChrome> {
  const payload = await getPayload({ config })
  const [nav, settings] = await Promise.all([
    payload.findGlobal({
      slug: 'navigation',
      locale,
      ...noFallback(locale),
      depth: 0,
      overrideAccess: false,
    }),
    payload.findGlobal({ slug: 'site-settings', locale, depth: 0, overrideAccess: false }),
  ])
  const header = cleanLinks(nav?.header)
  const footer = cleanLinks(nav?.footer)
  const [cta] = cleanLinks(nav?.headerCta ? [nav.headerCta] : [])
  return {
    siteName: settings?.siteName?.trim() || 'Chuka',
    tagline: settings?.tagline?.trim() || null,
    email: settings?.email || null,
    socials: (settings?.socials ?? []).map((s) => ({ label: s.label, url: s.url })),
    header: header.length ? header : DEFAULT_NAV[locale],
    headerCta: cta ?? DEFAULT_CTA[locale],
    footer: footer.length ? footer : header.length ? header : DEFAULT_NAV[locale],
  }
}

const fallbackChrome = (locale: Locale): SiteChrome => ({
  siteName: 'Chuka',
  tagline: null,
  email: null,
  socials: [],
  header: DEFAULT_NAV[locale],
  headerCta: DEFAULT_CTA[locale],
  footer: DEFAULT_NAV[locale],
})

/** Цэс, сайтын тохиргоо. DB түр алга бол кодын анхдагч цэс (сайт унахгүй). */
export const getSiteChrome = unstable_cache(
  async (locale: Locale): Promise<SiteChrome> => {
    try {
      return await loadChrome(locale)
    } catch (error) {
      console.error('site chrome: анхдагч цэс хэрэглэв', error)
      return fallbackChrome(locale)
    }
  },
  ['site-chrome'],
  { tags: ['navigation', 'site-settings'], revalidate: 60 * 60 * 24 },
)

/** Нийтлэгдсэн хуудас slug-аар (блокууд + SEO). */
export const getPublishedPage = unstable_cache(
  async (slug: string, locale: Locale): Promise<Page | null> => {
    const payload = await getPayload({ config })
    const { docs } = await payload.find({
      collection: 'pages',
      locale,
      ...noFallback(locale),
      depth: 2,
      limit: 1,
      overrideAccess: false,
      where: { slug: { equals: slug }, _status: { equals: 'published' } },
    })
    const page = docs[0] as Page | undefined
    // Англид: орчуулаагүй (нэргүй) хуудас байхгүй гэж үзнэ.
    return page?.title ? page : null
  },
  ['published-page'],
  { tags: ['pages', 'projects', 'posts', 'media', 'categories'], revalidate: 60 * 60 * 24 },
)

/** Build үед урьдчилан үүсгэх хуудсууд (home-оос бусад). */
export const getPublishedPageSlugs = unstable_cache(
  async (locale: Locale = 'mn'): Promise<string[]> => {
    const payload = await getPayload({ config })
    const { docs } = await payload.find({
      collection: 'pages',
      locale,
      ...noFallback(locale),
      depth: 0,
      limit: 200,
      overrideAccess: false,
      where: { _status: { equals: 'published' } },
      select: { slug: true, title: true },
    })
    return docs.filter((d) => d.title && d.slug && d.slug !== 'home').map((d) => d.slug as string)
  },
  ['published-page-slugs'],
  { tags: ['pages'], revalidate: 60 * 60 * 24 },
)
