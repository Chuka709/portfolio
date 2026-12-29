import type { SerializedLinkNode } from '@payloadcms/richtext-lexical'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import {
  defaultJSXConverters,
  type JSXConverters,
  RichText,
} from '@payloadcms/richtext-lexical/react'
import React from 'react'

import { localePath } from '@/i18n'
import { type Locale, pagePath } from '@/lib/pagePaths'
import { isExternal, safeHref } from '@/lib/ui'

/** Дотоод баримтын холбоосыг замд хөрвүүлнэ. */
function internalHref(node: SerializedLinkNode): string | undefined {
  const doc = node.fields.doc
  const value = doc?.value
  const slug = value && typeof value === 'object' && 'slug' in value ? String(value.slug) : null
  if (!slug) return undefined
  if (doc?.relationTo === 'pages') return pagePath(slug)
  if (doc?.relationTo === 'projects') return `/work/${encodeURIComponent(slug)}`
  if (doc?.relationTo === 'posts') return `/notes/${encodeURIComponent(slug)}`
  return undefined
}

/** Холбоос бүрийг safeHref-ээр шүүнэ: javascript:, data: зэрэг хэзээ ч render хийгдэхгүй. */
function linkFor(locale: Locale): JSXConverters['link'] {
  return function LinkConverter({ node, nodesToJSX }) {
    const n = node as SerializedLinkNode
    const children = nodesToJSX({ nodes: n.children })
    const internal = n.fields.linkType === 'internal' ? internalHref(n) : undefined
    const href = internal ? localePath(locale, internal) : safeHref(n.fields.url)
    if (!href) return <>{children}</>
    const external = isExternal(href)
    return (
      <a
        href={href}
        rel={external ? 'noopener noreferrer' : undefined}
        target={external && n.fields.newTab ? '_blank' : undefined}
      >
        {children}
      </a>
    )
  }
}

const convertersFor = (locale: Locale): JSXConverters => ({
  ...defaultJSXConverters,
  link: linkFor(locale),
  autolink: linkFor(locale) as unknown as JSXConverters['autolink'],
  // Энэ блокт зураг, хүснэгт идэвхгүй; хуучин өгөгдөлд үлдсэн бол юу ч render хийхгүй.
  upload: () => null,
  table: () => null,
})
const CONVERTERS = { mn: convertersFor('mn'), en: convertersFor('en') }

export function RichTextContent({
  data,
  locale = 'mn',
}: {
  data: SerializedEditorState | null | undefined
  locale?: Locale
}) {
  if (!data) return null
  return <RichText data={data} converters={CONVERTERS[locale]} disableContainer />
}
