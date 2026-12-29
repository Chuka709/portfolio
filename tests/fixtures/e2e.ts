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

await payload.create({
  collection: 'projects',
  data: completeProject(system.id, cover, screens, {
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
