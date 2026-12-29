/**
 * E2E-д хэрэгтэй жишээ өгөгдөл (зөвхөн тестийн DB): 2 ангилал, 2 нийтлэгдсэн төсөл, 1 ноорог,
 * «about» хуудас, цэс. `pnpm fixtures:e2e` — build-ээс өмнө (static хуудас үүнээс үүснэ).
 * Тестийн DB биш бол ажиллахгүй.
 */
import config from '@payload-config'
import { getPayload } from 'payload'

import { completeProject, createImage, resetDb } from '../int/helpers'

const db = process.env.DATABASE_URI ?? ''
if (!/\/portfolio_test(\?|$)/.test(db)) {
  console.error('Зөвхөн portfolio_test DB дээр ажиллана.')
  process.exit(1)
}

const payload = await getPayload({ config })
await resetDb(payload)
await payload.delete({
  collection: 'categories',
  where: { id: { exists: true } },
  overrideAccess: true,
})

const system = await payload.create({
  collection: 'categories',
  data: { name: 'Систем', slug: 'system', color: '#2348E8', background: '#E3E8FD', order: 1 },
  overrideAccess: true,
})
const game = await payload.create({
  collection: 'categories',
  data: {
    name: 'Тоглоом',
    slug: 'game',
    color: '#D9412B',
    background: '#F8E1DC',
    textColor: '#A82E1B',
    order: 3,
  },
  overrideAccess: true,
})

const cover = await createImage(payload, 'Nomada нүүр', 1600, 1000)
const screens = [
  await createImage(payload, 'Дэлгэц 1', 2880, 1800),
  await createImage(payload, 'Дэлгэц 2', 2880, 1800),
  await createImage(payload, 'Дэлгэц 3', 2880, 1800),
]

const lexical = (text: string) => ({
  root: {
    type: 'root',
    format: '' as const,
    indent: 0,
    version: 1,
    direction: 'ltr' as const,
    children: [
      {
        type: 'paragraph',
        format: '' as const,
        indent: 0,
        version: 1,
        direction: 'ltr' as const,
        textFormat: 0,
        children: [
          { type: 'text', text, format: 0, style: '', mode: 'normal', detail: 0, version: 1 },
        ],
      },
    ],
  },
})
const note = await payload.create({
  collection: 'posts',
  data: {
    title: 'Supabase-ийн үнэгүй багцад багтаах',
    slug: 'supabase-free-tier',
    excerpt: 'Ачааллыг бага байлгах арга',
    publishedAt: '2026-12-20T00:00:00.000Z',
    content: lexical('Үг '.repeat(450) + '<script>alert(1)</script>'),
    _status: 'published',
  },
  overrideAccess: true,
})
await payload.create({
  collection: 'posts',
  data: { title: 'Нууц тэмдэглэл', slug: 'secret-note', _status: 'draft' },
  draft: true,
  overrideAccess: true,
})

await payload.create({
  collection: 'projects',
  data: completeProject(system.id, cover, screens, {
    relatedPosts: [note.id],
    featured: true,
    order: 1,
    demoUrl: 'https://example.com/',
    results: [{ value: '20 000', label: 'тээврийн хэрэгсэл' }],
    lessons: 'Сургамж',
  }),
  overrideAccess: true,
})
await payload.create({
  collection: 'projects',
  data: completeProject(game.id, cover, screens, {
    title: 'Урхин захидал',
    slug: 'trap-mail',
    status: 'prototype',
    order: 2,
  }),
  overrideAccess: true,
})
await payload.create({
  collection: 'projects',
  data: { title: 'Нууц ноорог', slug: 'secret-draft', _status: 'draft' },
  draft: true,
  overrideAccess: true,
})

const settings = { animation: 'full', background: 'bg', hideOnMobile: false } as const
await payload.create({
  collection: 'pages',
  data: {
    title: 'Миний тухай',
    slug: 'about',
    _status: 'published',
    layout: [{ blockType: 'hero', title: 'Миний *тухай*', text: 'Танилцуулга', settings }],
    seo: { description: 'Миний тухай тайлбар' },
  },
  overrideAccess: true,
})
await payload.create({
  collection: 'pages',
  data: { title: 'Ноорог хуудас', slug: 'draft-page', _status: 'draft' },
  draft: true,
  overrideAccess: true,
})

await payload.updateGlobal({
  slug: 'navigation',
  data: {
    header: [
      { label: 'Төслүүд', href: '/work' },
      { label: 'Миний тухай', href: '/about' },
    ],
    headerCta: { label: 'Холбогдох', href: '/contact' },
    footer: [{ label: 'Төслүүд', href: '/work' }],
  },
  overrideAccess: true,
})

payload.logger.info('E2E өгөгдөл бэлэн.')
process.exit(0)
