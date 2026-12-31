import type { Metadata } from 'next'
import React from 'react'

import { RenderBlocks } from '@/components/blocks/RenderBlocks'
import { localePath, type Locale } from '@/i18n'
import { DEFAULT_HOME_BLOCKS, DEFAULT_HOME_BLOCKS_EN } from '@/lib/defaultHome'
import { pageMetadata } from '@/lib/metadata'
import { ogPath } from '@/lib/og/path'
import { getPublishedPage } from '@/lib/site'

async function loadHome(locale: Locale) {
  try {
    return await getPublishedPage('home', locale)
  } catch (error) {
    // Үйлдвэрлэлд алдааг нуухгүй (build унана, ISR хуучин хуудсаа үлдээнэ).
    if (process.env.NODE_ENV === 'production') throw error
    return null
  }
}

export async function homeMetadata(locale: Locale): Promise<Metadata> {
  const page = await loadHome(locale)
  // Нүүрний гарчиг нь сайтын анхдагч гарчиг (template-гүй).
  const meta = await pageMetadata({
    locale,
    seo: page?.seo,
    path: localePath(locale, '/'),
    card: ogPath(locale, 'site'),
    // Нүүр хоёр хэлээр үргэлж байна (CMS-гүй бол кодын анхдагч).
    languages: { mn: '/', en: '/en' },
  })
  if (page?.seo?.title) meta.title = { absolute: page.seo.title }
  return meta
}

/** Нүүр: «home» хуудасны блокууд, нийтлэгдээгүй бол кодын анхдагч. */
export async function HomeView({ locale }: { locale: Locale }) {
  const page = await loadHome(locale)
  const fallback = locale === 'en' ? DEFAULT_HOME_BLOCKS_EN : DEFAULT_HOME_BLOCKS
  const blocks = page?.layout?.length ? page.layout : fallback
  return <RenderBlocks blocks={blocks} locale={locale} projectMap />
}
