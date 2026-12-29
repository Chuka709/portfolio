import config from '@payload-config'
import type { Metadata } from 'next'
import { headers } from 'next/headers'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import React from 'react'

import { hasRole, ROLES } from '@/access'
import { LivePreviewRefresh } from '@/components/blocks/LivePreviewRefresh'
import { RenderBlocks } from '@/components/blocks/RenderBlocks'
import { isLocale } from '@/lib/pagePaths'

/**
 * Админы Live Preview: хуудасны НООРГИЙГ зөвхөн нэвтэрсэн ажилтанд (админ, редактор, зохиогч, үзэгч) харуулна.
 * Нэвтрээгүй бол 404 (хуудас байгаа эсэхийг ч илчлэхгүй). Кэшлэхгүй, индекслэхгүй.
 */
export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Урьдчилан харах',
  robots: { index: false, follow: false, nocache: true },
}

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export default async function PagePreview({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const { slug } = await params
  const query = await searchParams
  if (!SLUG_RE.test(slug)) notFound()
  const locale = isLocale(query.locale) ? query.locale : 'mn'

  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: await headers() })
  if (!hasRole(user, ...ROLES)) notFound()

  const { docs } = await payload.find({
    collection: 'pages',
    where: { slug: { equals: slug } },
    draft: true,
    locale,
    depth: 2,
    limit: 1,
    overrideAccess: false,
    user,
  })
  const page = docs[0]
  if (!page) notFound()

  return (
    <>
      <LivePreviewRefresh serverURL={payload.config.serverURL || ''} />
      <RenderBlocks blocks={page.layout} locale={locale} projectMap={page.slug === 'home'} />
    </>
  )
}
