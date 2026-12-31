/**
 * E2E-д хэрэгтэй жишээ өгөгдөл (зөвхөн тестийн DB): 2 ангилал, 2 нийтлэгдсэн төсөл, 1 ноорог,
 * «about» хуудас, цэс. `pnpm fixtures:e2e` — build-ээс өмнө (static хуудас үүнээс үүснэ).
 * Тестийн DB биш бол ажиллахгүй.
 */
import config from '@payload-config'
import { getPayload } from 'payload'

import { completeProject, createImage, pdfFile, resetDb } from '../int/helpers'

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

const nomada = await payload.create({
  collection: 'projects',
  data: completeProject(system.id, cover, screens, {
    relatedPosts: [note.id],
    featured: true,
    order: 1,
    demoUrl: 'https://example.com/',
    results: [{ value: '20 000', label: 'тээврийн хэрэгсэл' }],
    lessons: 'Сургамж',
    brief: {
      audience: 'Тээврийн компани, флотын менежер',
      solved: 'Олон мянган машиныг нэг дэлгэцээс хянах',
      myPart: 'Архитектур, бүрэн стек',
    },
  }),
  overrideAccess: true,
})
// Англиар нийтлэгдсэн нь зөвхөн Nomada (Урхин захидал, тэмдэглэл англи текстэй ч «Англиар нийтлэх» сонгоогүй).
await payload.update({
  collection: 'projects',
  id: nomada.id,
  locale: 'en',
  // Шаардлагатай талбарууд хэл тус бүрт бөглөгдөнө; гарчиг, товчийг англиар.
  data: completeProject(system.id, cover, screens, {
    summary: 'Fleet tracking for 20,000 vehicles',
    publishEn: true,
    relatedPosts: [note.id],
    featured: true,
    order: 1,
    demoUrl: 'https://example.com/',
    results: [{ value: '20 000', label: 'vehicles' }],
    lessons: 'Lessons',
    // «Миний хэсэг» хоосон: бөглөсөн мөр л харагдана.
    brief: { audience: 'Fleet operators', solved: 'Tracking thousands of vehicles on one screen' },
  }),
  overrideAccess: true,
})
const trapMail = await payload.create({
  collection: 'projects',
  data: completeProject(game.id, cover, screens, {
    title: 'Урхин захидал',
    slug: 'trap-mail',
    status: 'prototype',
    order: 2,
  }),
  overrideAccess: true,
})
// Англи орчуулгатай ч «Англиар нийтлэх» сонгоогүй → англи сайтад харагдахгүй.
await payload.update({
  collection: 'projects',
  id: trapMail.id,
  locale: 'en',
  data: completeProject(game.id, cover, screens, {
    title: 'Trap Mail',
    summary: 'Puzzle levels sent by link',
    slug: 'trap-mail',
    status: 'prototype',
    order: 2,
  }),
  overrideAccess: true,
})
await payload.update({
  collection: 'posts',
  id: note.id,
  locale: 'en',
  data: { title: 'Fitting the Supabase free tier' },
  overrideAccess: true,
})
await payload.create({
  collection: 'projects',
  data: { title: 'Нууц ноорог', slug: 'secret-draft', _status: 'draft' },
  draft: true,
  overrideAccess: true,
})

const settings = { animation: 'full', background: 'bg', hideOnMobile: false } as const
// CV зөвхөн монголоор: англи хуудсанд татах товч гарахгүй.
const cv = await payload.create({
  collection: 'documents',
  data: { title: 'CV' },
  file: pdfFile('chuka-cv.pdf'),
  overrideAccess: true,
})
const about = await payload.create({
  collection: 'pages',
  data: {
    title: 'Миний тухай',
    slug: 'about',
    _status: 'published',
    layout: [
      { blockType: 'hero', title: 'Миний *тухай*', text: 'Танилцуулга', settings },
      { blockType: 'download', heading: 'Анкет', file: cv.id, settings },
    ],
    seo: { description: 'Миний тухай тайлбар' },
  },
  overrideAccess: true,
})
await payload.update({
  collection: 'pages',
  id: about.id,
  locale: 'en',
  data: {
    title: 'About me',
    publishEn: true,
    layout: (about.layout ?? []).map((b) =>
      b.blockType === 'download'
        ? { ...b, heading: 'Résumé', file: null }
        : { ...b, title: 'About *me*', text: 'Introduction' },
    ),
    seo: { description: 'About me description' },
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

// Цэсний мөрүүд хэлүүдэд нийтлэг, зөвхөн нэр нь орчуулагдана: англи нэрийг мөрийн id-аар.
const nav = await payload.findGlobal({ slug: 'navigation', depth: 0, overrideAccess: true })
await payload.updateGlobal({
  slug: 'navigation',
  locale: 'en',
  data: {
    header: (nav.header ?? []).map((r) => ({
      id: r.id,
      href: r.href,
      label: r.href === '/work' ? 'Work' : 'About',
    })),
    headerCta: { label: 'Get in touch', href: nav.headerCta?.href },
    footer: (nav.footer ?? []).map((r) => ({ id: r.id, href: r.href, label: 'Work' })),
  },
  overrideAccess: true,
})

payload.logger.info('E2E өгөгдөл бэлэн.')
process.exit(0)
