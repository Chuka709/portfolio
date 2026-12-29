import type { Page } from '@/payload-types'

const settings = { animation: 'full', background: 'bg', hideOnMobile: false } as const

/**
 * Админд «home» хуудас нийтлэгдээгүй үеийн нүүр: батлагдсан дизайны дарааллаар
 * (танилцуулга, чиглүүлэх 3 карт, онцлох, бусад төсөл, тэмдэглэл). Админд «home» хуудас
 * нийтэлмэгц түүгээр солигдоно.
 */
export const DEFAULT_HOME_BLOCKS: NonNullable<Page['layout']> = [
  {
    blockType: 'hero',
    settings,
    eyebrow: 'Сайн байна уу, би Чука —',
    title: '*систем*, *газрын зураг*, *тоглоом*, *ном* бүтээдэг хөгжүүлэгч.',
    text: 'Санаанаас нь ашиглалтад хүртэл өөрөө бүтээдэг. Монгол хэрэглэгч, монгол хэлд яг тохирсон шийдэлд онцгой анхаардаг.',
    primary: { label: 'Төслүүд үзэх', href: '/work' },
    secondary: { label: 'Холбогдох', href: '/contact' },
  },
  {
    blockType: 'paths',
    settings,
    heading: 'Танд юу хэрэгтэй вэ',
    items: [
      { question: 'Ажилтан хайж байна уу?', label: 'Миний тухай, туршлага', href: '/about' },
      { question: 'Төсөл хийлгэх үү?', label: 'Төслөө ярилцъя', href: '/contact' },
      { question: 'Тоглох, унших уу?', label: 'Тоглоом ба номууд', href: '/work' },
    ],
  },
  { blockType: 'featuredProjects', heading: 'Онцлох төслүүд', source: 'featured', settings },
  {
    blockType: 'projectIndex',
    settings,
    heading: 'Бусад төслүүд',
    excludeFeatured: true,
    link: { label: 'Ангиллаар харах', href: '/work' },
  },
  { blockType: 'latestNotes', heading: 'Сүүлийн тэмдэглэл', count: 3, settings },
]

/** Англи хувилбарын анхдагч нүүр (админд англи «home» нийтлээгүй үед). */
export const DEFAULT_HOME_BLOCKS_EN: NonNullable<Page['layout']> = [
  {
    blockType: 'hero',
    settings,
    eyebrow: 'Hi, I am Chuka —',
    title: 'a developer who builds *systems*, *maps*, *games* and *books*.',
    text: 'I take ideas all the way from sketch to production, with special care for Mongolian users and the Mongolian language.',
    primary: { label: 'See projects', href: '/work' },
    secondary: { label: 'Get in touch', href: '/contact' },
  },
  { blockType: 'featuredProjects', heading: 'Featured projects', source: 'featured', settings },
  {
    blockType: 'projectIndex',
    heading: 'Other projects',
    excludeFeatured: true,
    link: { label: 'Browse by category', href: '/work' },
    settings,
  },
  { blockType: 'latestNotes', heading: 'Latest notes', count: 3, settings },
]
