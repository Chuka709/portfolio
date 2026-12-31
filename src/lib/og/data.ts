import 'server-only'

import { t } from '@/i18n'
import { effectiveBrand } from '@/lib/brand'
import { getProjectSummaries } from '@/lib/blockData'
import { getPublishedNote, getPublishedNotes } from '@/lib/notesData'
import { isLocale, type Locale } from '@/lib/pagePaths'
import { getPublishedProject } from '@/lib/projectData'
import { getBrand } from '@/lib/queries'
import { getPublishedPage, getPublishedPageSlugs, getSiteChrome } from '@/lib/site'
import { SITE_DEFAULTS } from '@/lib/siteDefaults'
import { safeHex } from '@/lib/ui'
import type { Category } from '@/payload-types'

import type { OgCard } from './card'

/**
 * Хуваалцах зургийн зам ба агуулга. Зам: /og/{mn|en}/site · /og/{locale}/{work|notes|contact} ·
 * /og/{locale}/work/{slug} · /og/{locale}/notes/{slug} · /og/{locale}/page/{slug}.
 * Зөвхөн нийтлэгдсэн агуулга; бусад бүх зам 404.
 */
const SECTIONS = ['work', 'notes', 'contact'] as const
type Section = (typeof SECTIONS)[number]
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

function host(): string | undefined {
  try {
    const url = process.env.NEXT_PUBLIC_SERVER_URL
    const h = url ? new URL(url).hostname : ''
    return h && h !== 'localhost' ? h : undefined
  } catch {
    return undefined
  }
}

async function base(locale: Locale) {
  const [brand, chrome] = await Promise.all([getBrand(locale), getSiteChrome(locale)])
  const c = effectiveBrand(brand?.colors)
  return {
    brand,
    chrome,
    card: {
      siteName: chrome.siteName,
      role: t(locale).role,
      host: host(),
      colors: { bg: c.bg, ink: c.ink, muted: c.muted },
    },
  }
}

const categoryOf = (c: number | Category | null | undefined) =>
  c && typeof c === 'object' ? c : null

export async function ogCardFor(localeParam: string, path: string[]): Promise<OgCard | null> {
  if (!isLocale(localeParam)) return null
  const locale: Locale = localeParam
  const d = t(locale)
  const [kind, slug, ...rest] = path
  if (rest.length) return null

  if (!slug) {
    if (kind === 'site') {
      const { brand, chrome, card } = await base(locale)
      return {
        ...card,
        title: brand?.seo?.title || chrome.siteName || SITE_DEFAULTS[locale].title,
        description: brand?.seo?.description || chrome.tagline || SITE_DEFAULTS[locale].description,
      }
    }
    if (!SECTIONS.includes(kind as Section)) return null
    const { card } = await base(locale)
    const text = {
      work: { title: d.work.title, description: d.work.description },
      notes: { title: d.notes.title, description: d.notes.description },
      contact: { title: d.contact.metaTitle, description: d.contact.description },
    }[kind as Section]
    return { ...card, ...text }
  }

  if (!SLUG_RE.test(slug)) return null

  if (kind === 'work') {
    const p = await getPublishedProject(slug, locale)
    if (!p) return null
    const { card } = await base(locale)
    const cat = categoryOf(p.category)
    return {
      ...card,
      kicker: cat?.name ?? d.work.title,
      accent: safeHex(cat?.color),
      title: p.title,
      description: p.summary,
    }
  }

  if (kind === 'notes') {
    const note = await getPublishedNote(slug, locale)
    if (!note) return null
    const { card } = await base(locale)
    const project = note.projects[0]
    return {
      ...card,
      kicker: project ? `${d.notes.metaTitle} · ${project.title}` : d.notes.metaTitle,
      accent: safeHex(project?.category?.color),
      title: note.post.title,
      description: note.post.excerpt,
    }
  }

  if (kind === 'page') {
    if (slug === 'home') return null
    const page = await getPublishedPage(slug, locale)
    if (!page) return null
    const { card } = await base(locale)
    return { ...card, title: page.seo?.title || page.title, description: page.seo?.description }
  }

  return null
}

/** Build үед урьдчилан зурах бүх зураг (шинэ агуулга ISR-ээр нэмэгдэнэ). */
export async function ogStaticParams(): Promise<{ locale: string; path: string[] }[]> {
  const out: { locale: string; path: string[] }[] = []
  for (const locale of ['mn', 'en'] as const) {
    out.push({ locale, path: ['site'] }, ...SECTIONS.map((s) => ({ locale, path: [s] })))
    try {
      const [projects, notes, pages] = await Promise.all([
        getProjectSummaries(locale),
        getPublishedNotes(locale),
        getPublishedPageSlugs(locale),
      ])
      out.push(
        ...projects.map((p) => ({ locale, path: ['work', p.slug] })),
        ...notes.map((n) => ({ locale, path: ['notes', n.slug] })),
        ...pages.map((s) => ({ locale, path: ['page', s] })),
      )
    } catch (error) {
      if (process.env.NODE_ENV === 'production') throw error
    }
  }
  return out
}
