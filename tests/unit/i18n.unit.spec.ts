import { describe, expect, it } from 'vitest'

import { DICTS, localePath, otherLocalePath } from '@/i18n'
import { parseInquiry } from '@/lib/inquiry'

describe('localePath', () => {
  it('англид /en угтвар, монголд хэвээр, гадаад холбоосыг хөндөхгүй', () => {
    expect(localePath('mn', '/work')).toBe('/work')
    expect(localePath('en', '/')).toBe('/en')
    expect(localePath('en', '/work/nomada')).toBe('/en/work/nomada')
    expect(localePath('en', '/contact?intent=project')).toBe('/en/contact?intent=project')
    expect(localePath('en', '/en/work')).toBe('/en/work')
    expect(localePath('en', 'https://example.com/')).toBe('https://example.com/')
    expect(localePath('en', '//evil.example')).toBe('//evil.example')
    expect(localePath('en', 'mailto:a@b.mn')).toBe('mailto:a@b.mn')
    // «/english» гэх мэт «en»-ээр эхэлсэн slug-ийг угтвар гэж андуурахгүй.
    expect(localePath('en', '/english')).toBe('/en/english')
  })
  it('otherLocalePath: хоёр тийш', () => {
    expect(otherLocalePath('en', '/en')).toBe('/')
    expect(otherLocalePath('en', '/en/work')).toBe('/work')
    expect(otherLocalePath('mn', '/work')).toBe('/en/work')
    expect(otherLocalePath('mn', '/')).toBe('/en')
  })
})

describe('толь', () => {
  it('хоёр хэлний түлхүүр ижил', () => {
    const keys = (o: object, p = ''): string[] =>
      Object.entries(o).flatMap(([k, v]) =>
        v && typeof v === 'object' ? keys(v, `${p}${k}.`) : [`${p}${k}`],
      )
    expect(keys(DICTS.en).sort()).toEqual(keys(DICTS.mn).sort())
  })
})

describe('parseInquiry хэлээр', () => {
  const form = (v: Record<string, string>) => ({ get: (k: string) => v[k] ?? null })
  it('алдааны мессеж англиар', () => {
    const r = parseInquiry(form({ intent: 'x', name: '', email: 'bad', message: '' }), 'en')
    expect(r.ok).toBe(false)
    if ('errors' in r) {
      expect(r.errors.email).toMatch(/looks wrong/)
      expect(r.errors.intent).toMatch(/choose/)
      expect(r.errors.consent).toMatch(/agree/)
    }
  })
  it('анхдагч нь монгол', () => {
    const r = parseInquiry(form({ email: 'bad' }))
    if ('errors' in r) expect(r.errors.email).toMatch(/Имэйл хаяг буруу/)
  })
})
