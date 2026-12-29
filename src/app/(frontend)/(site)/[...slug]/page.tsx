import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import React from 'react'

import { RenderBlocks } from '@/components/blocks/RenderBlocks'
import { pageMetadata } from '@/lib/metadata'
import { getPublishedPage, getPublishedPageSlugs } from '@/lib/site'

/**
 * Админы «Хуудсууд»-аас угсарсан хуудас (/about, /privacy …). Нэг түвшний slug л;
 * бусад бүх зам (/a/b, буруу тэмдэгт) 404. Static + ISR.
 */
export const revalidate = 86400

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

type Params = Promise<{ slug: string[] }>

async function load(params: Params) {
  const { slug } = await params
  if (slug.length !== 1 || !SLUG_RE.test(slug[0]) || slug[0] === 'home') return null
  return getPublishedPage(slug[0], 'mn')
}

export async function generateStaticParams() {
  try {
    return (await getPublishedPageSlugs()).map((s) => ({ slug: [s] }))
  } catch (error) {
    if (process.env.NODE_ENV === 'production') throw error
    return []
  }
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const page = await load(params)
  if (!page) return { title: 'Хуудас олдсонгүй', robots: { index: false, follow: false } }
  return pageMetadata({ seo: page.seo, title: page.title, path: `/${page.slug}` })
}

export default async function CmsPage({ params }: { params: Params }) {
  const page = await load(params)
  if (!page) notFound()
  return <RenderBlocks blocks={page.layout} locale="mn" />
}
