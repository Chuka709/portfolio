import { describe, expect, it } from 'vitest'

import { cleanLinks, formatPeriod } from '@/lib/siteHelpers'

describe('cleanLinks (цэсний мөр)', () => {
  it('дотоод зам, https-ийг үлдээж, аюултай болон хоосныг хасна', () => {
    expect(
      cleanLinks([
        { label: 'Төслүүд', href: '/work' },
        { label: ' Блог ', href: 'https://example.com/blog' },
        { label: 'Муу', href: 'javascript:alert(1)' },
        { label: 'Протокол', href: '//evil.example' },
        { label: 'Имэйл', href: 'mailto:a@b.mn' },
        { label: 'Өгөгдөл', href: 'data:text/html,x' },
        { label: '', href: '/about' },
        { label: 'Хоосон', href: '' },
        { label: null, href: null },
      ]),
    ).toEqual([
      { label: 'Төслүүд', href: '/work' },
      { label: 'Блог', href: 'https://example.com/blog' },
    ])
    expect(cleanLinks(null)).toEqual([])
  })
})

describe('formatPeriod', () => {
  it('сараар, дуусаагүй бол «одоо»', () => {
    expect(formatPeriod('2026-12-01T00:00:00.000Z')).toBe('2026.12 — одоо')
    expect(formatPeriod('2025-03-01T00:00:00.000Z', '2025-11-30T00:00:00.000Z')).toBe(
      '2025.03 — 2025.11',
    )
    expect(formatPeriod(null)).toBe('')
  })
})
