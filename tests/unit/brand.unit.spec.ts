import { readFileSync } from 'node:fs'
import path from 'node:path'

import { describe, expect, it } from 'vitest'

import { validateLinkHref } from '@/fields/link'
import { BRAND_COLORS, brandContrastErrors, brandCss, effectiveBrand } from '@/lib/brand'
import { contrastRatio, DARK } from '@/lib/contrast'
import { pagePath, previewPath } from '@/lib/pagePaths'

const tokensCss = readFileSync(path.resolve(__dirname, '../../src/styles/tokens.css'), 'utf8')
  .replace(/\s+/g, ' ')
  .replace(/\( /g, '(')

describe('брэндийн өнгө', () => {
  it.each(BRAND_COLORS.map((c) => [c.token, c.key, c.fallback]))(
    '%s токен --brand-%s-ийг уншиж, анхдагч нь %s',
    (token, key, fallback) => {
      expect(tokensCss).toContain(`${token}: light-dark(var(--brand-${key}, ${fallback})`)
    },
  )

  it('анхдагч өнгөнүүд тодролын шалгалтыг давна', () => {
    expect(brandContrastErrors({})).toEqual([])
  })

  it('өөрчлөөгүй бол CSS хоосон', () => {
    expect(brandCss(null)).toBe('')
    expect(brandCss({ bg: '#F3F0E8' })).toBe('')
  })

  it('зөвхөн #RRGGBB утга CSS-д орно (injection-гүй)', () => {
    const css = brandCss({
      bg: '#ffffff',
      ink: 'red;}</style><script>alert(1)</script>',
      card: 'url(javascript:alert(1))',
    })
    expect(css).toBe(':root{--brand-bg:#ffffff}')
  })

  it('бүдэг текстийг хадгалахгүй', () => {
    const errors = brandContrastErrors({ ink: '#9a9a9a' })
    expect(errors.map((e) => e.key)).toContain('ink')
    expect(errors[0].message).toMatch(/4\.5:1/)
  })

  it('бараан дэвсгэр сонговол текстийн тодрол унаж хадгалахгүй', () => {
    expect(brandContrastErrors({ bg: '#202020' }).length).toBeGreaterThan(0)
  })

  it('фокус, алдааны бараан хувилбар бараан дэвсгэр дээр уншигдана', () => {
    const css = brandCss({ focus: '#1a3399', danger: '#8a1c0c' })
    const focusDark = /--brand-focus-dark:(#[0-9a-f]{6})/.exec(css)![1]
    const dangerDark = /--brand-danger-dark:(#[0-9a-f]{6})/.exec(css)![1]
    expect(contrastRatio(focusDark, DARK.bg)).toBeGreaterThanOrEqual(3)
    expect(contrastRatio(dangerDark, DARK.bg)).toBeGreaterThanOrEqual(4.5)
  })

  it('буруу утгыг анхдагчаар солино', () => {
    expect(effectiveBrand({ bg: 'blue' }).bg).toBe('#f3f0e8')
  })
})

describe('товч, цэсний холбоос', () => {
  it.each(['/', '/work', '/work/nomada', '/contact#form', 'https://github.com/x', ''])(
    '%s зөвшөөрөгдөнө',
    (v) => expect(validateLinkHref(v)).toBe(true),
  )
  it.each([
    'javascript:alert(1)',
    'data:text/html,x',
    '//evil.example',
    '/\\evil',
    '/../admin',
    'http://example.com',
    'mailto:x@y.z',
    '/Work ',
  ])('%s татгалзана', (v) => expect(validateLinkHref(v)).not.toBe(true))
})

describe('хуудасны зам', () => {
  it('home нүүр, бусад /slug', () => {
    expect(pagePath('home')).toBe('/')
    expect(pagePath('about')).toBe('/about')
    expect(pagePath('../x')).toBeUndefined()
  })
  it('урьдчилан харах зөвхөн зөв slug, хэлтэй', () => {
    expect(previewPath('pages', 'about', 'en')).toMatch(/\/preview\/pages\/about\?locale=en$/)
    expect(previewPath('pages', 'about', 'xx')).toMatch(/locale=mn$/)
    expect(previewPath('pages', 'a/b', 'mn')).toBe('')
    expect(previewPath('pages', undefined)).toBe('')
  })
})
