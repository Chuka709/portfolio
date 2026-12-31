import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import React from 'react'

import { RenderBlocks } from '@/components/blocks/RenderBlocks'
import { localePath, t, type Locale } from '@/i18n'
import { pageMetadata } from '@/lib/metadata'
import { ogPath } from '@/lib/og/path'
import { getPublishedPage, getPublishedPageSlugs } from '@/lib/site'

/**
 * Админы «Хуудсууд»-аас угсарсан хуудас (/about, /privacy …). Нэг түвшний slug л;
 * бусад бүх зам (/a/b, буруу тэмдэгт) 404.
 */
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export type SlugParams = Promise<{ slug: string[] }>

async function load(params: SlugParams, locale: Locale) {
  const { slug } = await params
  if (slug.length !== 1 || !SLUG_RE.test(slug[0]) || slug[0] === 'home') return null
  return getPublishedPage(slug[0], locale)
}

export async function cmsPageParams(locale: Locale) {
  try {
    return (await getPublishedPageSlugs(locale)).map((s) => ({ slug: [s] }))
  } catch (error) {
    if (process.env.NODE_ENV === 'production') throw error
    return []
  }
}

export async function cmsPageMetadata(params: SlugParams, locale: Locale): Promise<Metadata> {
  const page = await load(params, locale)
  if (!page) return { title: t(locale).notFound.meta, robots: { index: false, follow: false } }
  const path = `/${page.slug}`
  const other = await getPublishedPage(page.slug, locale === 'en' ? 'mn' : 'en').catch(() => null)
  return pageMetadata({
    locale,
    seo: page.seo,
    title: page.title,
    path: localePath(locale, path),
    card: ogPath(locale, 'page', page.slug),
    languages: other ? { mn: path, en: localePath('en', path) } : undefined,
  })
}

export async function CmsPageView({ params, locale }: { params: SlugParams; locale: Locale }) {
  const page = await load(params, locale)
  if (!page) notFound()
  return <RenderBlocks blocks={page.layout} locale={locale} />
}
