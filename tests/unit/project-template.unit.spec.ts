import { describe, expect, it } from 'vitest'

import {
  checkMediaSpec,
  IMAGE_SPECS,
  type MediaInfo,
  projectCompleteness,
  secondaryLocaleGaps,
} from '@/lib/projectTemplate'

const spec = (field: string) => IMAGE_SPECS.find((s) => s.field === field)!
const img = (
  id: number,
  width: number,
  height: number,
  extra: Partial<MediaInfo> = {},
): MediaInfo => ({
  id,
  width,
  height,
  mimeType: 'image/jpeg',
  alt: 'тайлбар',
  ...extra,
})

const full = {
  title: 'Nomada',
  slug: 'nomada',
  category: 1,
  status: 'in-development',
  summary: 'GPS',
  periodStart: '2026-01-01',
  role: 'Бүрэн стек',
  stack: [{ label: 'Next.js' }],
  cover: 10,
  desktopScreens: [11, 12, 13],
  problem: 'a',
  solution: 'b',
  features: [
    { title: 'A', text: 'a' },
    { title: 'B', text: 'b' },
    { title: 'C', text: 'c' },
  ],
}
const media = new Map<number | string, MediaInfo>([
  [10, img(10, 1600, 1000)],
  [11, img(11, 2880, 1800)],
  [12, img(12, 3200, 2000)],
  [13, img(13, 2880, 1800)],
])

describe('зургийн загвар', () => {
  it.each([
    ['cover', img(1, 1600, 1000), null],
    ['cover', img(1, 3200, 2000), null],
    ['cover', img(1, 1920, 1080), /харьцаа 16:10/],
    ['cover', img(1, 800, 500), /1600×1000/],
    ['cover', img(1, 1600, 1000, { mimeType: 'image/svg+xml' }), /зөвхөн зураг/],
    ['cover', img(1, 1600, 1000, { mimeType: 'video/mp4' }), /зөвхөн зураг/],
    ['mobileScreens', img(1, 1179, 2556), null],
    ['mobileScreens', img(1, 1080, 1920), /9:19.5/],
    ['logo', img(1, 0, 0, { mimeType: 'image/svg+xml', width: null, height: null }), null],
    ['logo', img(1, 512, 512), null],
    ['logo', img(1, 600, 400), /1:1/],
    ['video', img(1, 0, 0, { mimeType: 'video/mp4' }), null],
    ['video', img(1, 1920, 1080), /зөвхөн видео/],
    ['ogImage', img(1, 1200, 630), null],
    ['cardImage', img(1, 1200, 900), null],
  ] as const)('%s %o', (field, media, expected) => {
    const result = checkMediaSpec(spec(field), media)
    if (expected === null) expect(result).toBeNull()
    else expect(result).toMatch(expected)
  })
})

describe('бүрэн байдал (14 зүйл)', () => {
  it('бүрэн төсөл 14/14', () => {
    const r = projectCompleteness(full, media)
    expect(r.total).toBe(14)
    expect(r.done).toBe(14)
    expect(r.complete).toBe(true)
  })

  it('хоосон төсөл 0/14, дутууг нэрлэнэ', () => {
    const r = projectCompleteness({}, new Map())
    expect(r.done).toBe(0)
    expect(r.items.filter((i) => !i.done).map((i) => i.key)).toContain('coverAlt')
  })

  it('cover-ын alt хоосон бол дутуу', () => {
    const m = new Map(media)
    m.set(10, img(10, 1600, 1000, { alt: '' }))
    const r = projectCompleteness(full, m)
    expect(r.items.find((i) => i.key === 'coverAlt')?.done).toBe(false)
    expect(r.complete).toBe(false)
  })

  it('desktop 2 ширхэг, боломж 2 мөр бол дутуу', () => {
    const r = projectCompleteness(
      { ...full, desktopScreens: [11, 12], features: full.features.slice(0, 2) },
      media,
    )
    expect(r.done).toBe(12)
  })

  it('буруу хэмжээтэй зураг бүрэн байдлыг хаана', () => {
    const m = new Map(media)
    m.set(11, img(11, 1920, 1080))
    const r = projectCompleteness(full, m)
    expect(r.done).toBe(14)
    expect(r.complete).toBe(false)
    expect(r.mediaErrors[0]?.path).toBe('desktopScreens')
  })

  it('populate хийсэн объектыг ч ID гэж уншина', () => {
    const r = projectCompleteness({ ...full, cover: { id: 10 }, category: { id: 1 } }, media)
    expect(r.complete).toBe(true)
  })
})

describe('англи хувилбар', () => {
  it('огт эхлээгүй бол шаардлагагүй', () => expect(secondaryLocaleGaps({})).toEqual([]))
  it('эхэлсэн бол нэр, товч тайлбар хоёулаа', () => {
    expect(secondaryLocaleGaps({ title: 'Nomada' })).toEqual(['Товч тайлбар'])
    expect(secondaryLocaleGaps({ problem: 'x' })).toEqual(['Нэр', 'Товч тайлбар'])
    expect(secondaryLocaleGaps({ title: 'A', summary: 'B' })).toEqual([])
  })
})
