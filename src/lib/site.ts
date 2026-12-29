import 'server-only'

import config from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'

import { NAV_ITEMS } from '@/components/site/nav'
import type { Locale } from '@/lib/pagePaths'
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

const DEFAULT_NAV: NavLinkItem[] = NAV_ITEMS.map(({ label, href }) => ({ label, href }))
const DEFAULT_CTA: NavLinkItem = { label: 'Хамтран ажиллах', href: '/contact' }

async function loadChrome(locale: Locale): Promise<SiteChrome> {
  const payload = await getPayload({ config })
  const [nav, settings] = await Promise.all([
    payload.findGlobal({ slug: 'navigation', locale, depth: 0, overrideAccess: false }),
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
    header: header.length ? header : DEFAULT_NAV,
    headerCta: cta ?? DEFAULT_CTA,
    footer: footer.length ? footer : header.length ? header : DEFAULT_NAV,
  }
}

const FALLBACK_CHROME: SiteChrome = {
  siteName: 'Chuka',
  tagline: null,
  email: null,
  socials: [],
  header: DEFAULT_NAV,
  headerCta: DEFAULT_CTA,
  footer: DEFAULT_NAV,
}

/** Цэс, сайтын тохиргоо. DB түр алга бол кодын анхдагч цэс (сайт унахгүй). */
export const getSiteChrome = unstable_cache(
  async (locale: Locale): Promise<SiteChrome> => {
    try {
      return await loadChrome(locale)
    } catch (error) {
      console.error('site chrome: анхдагч цэс хэрэглэв', error)
      return FALLBACK_CHROME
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
      depth: 2,
      limit: 1,
      overrideAccess: false,
      where: { slug: { equals: slug }, _status: { equals: 'published' } },
    })
    return (docs[0] as Page | undefined) ?? null
  },
  ['published-page'],
  { tags: ['pages', 'projects', 'posts', 'media', 'categories'], revalidate: 60 * 60 * 24 },
)

/** Build үед урьдчилан үүсгэх хуудсууд (home-оос бусад). */
export const getPublishedPageSlugs = unstable_cache(
  async (): Promise<string[]> => {
    const payload = await getPayload({ config })
    const { docs } = await payload.find({
      collection: 'pages',
      depth: 0,
      limit: 200,
      overrideAccess: false,
      where: { _status: { equals: 'published' } },
      select: { slug: true },
    })
    return docs.map((d) => d.slug).filter((s): s is string => !!s && s !== 'home')
  },
  ['published-page-slugs'],
  { tags: ['pages'], revalidate: 60 * 60 * 24 },
)
