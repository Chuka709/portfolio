import { writeFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

import { cardContent, OG_SIZE, type OgCard, renderOgCard, titleSize, truncate } from '@/lib/og/card'
import { ogPath } from '@/lib/og/path'

const card: OgCard = {
  siteName: 'Чука',
  role: 'хөгжүүлэгч',
  host: 'munkhly.com',
  kicker: 'Систем',
  accent: '#2348e8',
  title: 'Нэгдсэн удирдлагын систем',
  description:
    'Олон салбартай худалдааны байгууллагын бараа, үлдэгдэл, борлуулалтыг нэг самбараас харж удирдана.',
  colors: { bg: '#f3f0e8', ink: '#15171a', muted: '#4a4e55' },
}

/** PNG-ийн толгойноос өргөн, өндөр (IHDR). */
const pngSize = (buf: Buffer) => ({ width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) })

describe('хуваалцах зураг', () => {
  it('урт текстийг үгийн заагаар таслана', () => {
    expect(truncate('богино', 20)).toBe('богино')
    const long = truncate('нэг хоёр гурав дөрөв тав зургаа долоо найм ес арав', 24)
    expect(long.length).toBeLessThanOrEqual(24)
    expect(long.endsWith('…')).toBe(true)
    expect(long).not.toMatch(/\s…$/)
  })

  it('гарчиг урт бол үсэг жижгэрнэ, 96 тэмдэгтээс хэтрэхгүй', () => {
    expect(titleSize('Nomada')).toBeGreaterThan(
      titleSize('Олон салбартай худалдааны байгууллагын систем'),
    )
    expect(cardContent({ ...card, title: 'ү'.repeat(300) }).title.length).toBeLessThanOrEqual(96)
  })

  it('зам: /og/{хэл}/...', () => {
    expect(ogPath('mn', 'work', 'nomada')).toBe('/og/mn/work/nomada')
    expect(ogPath('en', 'site')).toBe('/og/en/site')
  })

  it('PNG 1200×630 зурна (кирилл, Ө Ү үсэгтэй)', async () => {
    const res = await renderOgCard({ ...card, title: 'Өнгө агнуур ба Үүлэн тоглоом' })
    expect(res.headers.get('content-type')).toBe('image/png')
    const buf = Buffer.from(await res.arrayBuffer())
    expect(buf.subarray(1, 4).toString()).toBe('PNG')
    expect(pngSize(buf)).toEqual(OG_SIZE)
    // Зургийг нүдээр шалгах: OG_PREVIEW=/tmp/og.png pnpm vitest run tests/unit/og.unit.spec.ts
    if (process.env.OG_PREVIEW) writeFileSync(process.env.OG_PREVIEW, buf)
  })
})
