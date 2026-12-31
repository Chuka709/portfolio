import type { Where } from 'payload'

/** Хуудасны нийтийн зам ба урьдчилан харах зам (Payload ба Next.js хоёулаа хэрэглэнэ). */
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const LOCALES = ['mn', 'en'] as const
export type Locale = (typeof LOCALES)[number]

export const isLocale = (v: unknown): v is Locale =>
  typeof v === 'string' && (LOCALES as readonly string[]).includes(v)

export function pagePath(slug: string): string | undefined {
  if (!SLUG_RE.test(slug)) return undefined
  return slug === 'home' ? '/' : `/${slug}`
}

const serverUrl = () => (process.env.NEXT_PUBLIC_SERVER_URL || '').replace(/\/$/, '')

/**
 * Админы Live Preview / Preview товчны URL. Зөвхөн өөрийн домэйн, буруу slug үед хоосон
 * (Payload тэр үед урьдчилан харахыг харуулахгүй).
 */
export function previewPath(collection: 'pages', slug: unknown, locale?: unknown): string {
  if (typeof slug !== 'string' || !SLUG_RE.test(slug)) return ''
  const lang = isLocale(locale) ? locale : 'mn'
  return `${serverUrl()}/preview/${collection}/${slug}?locale=${lang}`
}

/**
 * Англи хуудсанд монгол текст «fallback»-аар орохгүй: орчуулаагүй баримт англи сайтад харагдахгүй.
 * Payload-ийн find/findGlobal-д дэлгэнэ.
 */
export const noFallback = (locale: Locale) =>
  locale === 'en' ? ({ fallbackLocale: false } as const) : ({} as const)

/**
 * Нийтийн сайтад харагдах нөхцөл: нийтлэгдсэн, англид мөн «Англиар нийтлэх» сонгосон.
 * Payload-ийн where-д дэлгэнэ: `where: { ...publicWhere(locale), slug: { equals } }`.
 */
export const publicWhere = (locale: Locale): Where =>
  locale === 'en'
    ? { _status: { equals: 'published' }, publishEn: { equals: true } }
    : { _status: { equals: 'published' } }
