import type { Metadata } from 'next'
import React from 'react'

import { RenderBlocks } from '@/components/blocks/RenderBlocks'
import { DEFAULT_HOME_BLOCKS } from '@/lib/defaultHome'
import { pageMetadata } from '@/lib/metadata'
import { getPublishedPage } from '@/lib/site'

// Static + ISR: админаас өөрчлөхөд tag-аар шинэчлэгдэнэ.
export const revalidate = 86400

async function loadHome() {
  try {
    return await getPublishedPage('home', 'mn')
  } catch (error) {
    // Үйлдвэрлэлд алдааг нуухгүй (build унана, ISR хуучин хуудсаа үлдээнэ).
    if (process.env.NODE_ENV === 'production') throw error
    return null
  }
}

export async function generateMetadata(): Promise<Metadata> {
  const page = await loadHome()
  // Нүүрний гарчиг нь сайтын анхдагч гарчиг (template-гүй).
  const meta = await pageMetadata({ seo: page?.seo, path: '/' })
  if (page?.seo?.title) meta.title = { absolute: page.seo.title }
  return meta
}

export default async function HomePage() {
  const page = await loadHome()
  const blocks = page?.layout?.length ? page.layout : DEFAULT_HOME_BLOCKS
  return <RenderBlocks blocks={blocks} locale="mn" />
}
