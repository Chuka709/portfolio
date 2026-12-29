import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { ImageSlot } from '@/components/ui/ImageSlot'
import { categoryStyle, cssIdent, safeHex, safeHref } from '@/lib/ui'

describe('safeHref: CMS-ийн холбоосыг шалгана', () => {
  it.each([
    ['/work/nomada', '/work/nomada'],
    ['#problem', '#problem'],
    ['https://github.com/x', 'https://github.com/x'],
    ['mailto:hi@example.com', 'mailto:hi@example.com'],
  ])('%s зөвшөөрнө', (input, out) => {
    expect(safeHref(input)).toBe(out)
  })

  it.each([
    'javascript:alert(1)',
    ' JavaScript:alert(1)',
    'data:text/html,<script>alert(1)</script>',
    '//evil.example',
    '/\\evil.example',
    'http://insecure.example',
    'vbscript:x',
    '',
  ])('%s хаана', (input) => {
    expect(safeHref(input)).toBeUndefined()
  })
})

describe('өнгө, CSS identifier', () => {
  it('зөвхөн #RRGGBB', () => {
    expect(safeHex('#2348E8')).toBe('#2348E8')
    expect(safeHex('red')).toBeUndefined()
    expect(safeHex('#fff;background:url(x)')).toBeUndefined()
  })

  it('ангиллын буруу өнгийг inline style-д оруулахгүй', () => {
    const style = categoryStyle({
      color: '#2348E8',
      background: 'url(https://evil.example/x.png)',
      textColor: null,
    }) as Record<string, string>
    expect(Object.keys(style).sort()).toEqual(['--cat', '--cat-text'])
    expect(style['--cat']).toMatch(/^light-dark\(#2348E8, #[0-9a-f]{6}\)$/)
    expect(JSON.stringify(style)).not.toContain('url(')
  })

  it('view-transition нэр аюулгүй', () => {
    expect(cssIdent('card', 'Nomada v2!')).toBe('card-nomada-v2-')
    expect(cssIdent('card', '')).toBe('card-x')
  })
})

describe('ImageSlot', () => {
  it('next/image-ийн srcset-тэй энгийн <img>, анхдагчаар lazy', () => {
    const html = renderToStaticMarkup(
      createElement(ImageSlot, {
        src: '/api/media/file/cover.jpg',
        alt: 'Nomada хяналтын самбар',
        ratio: 'cover',
        sizes: '100vw',
      }),
    )
    expect(html).toContain('aspect-ratio:16 / 10')
    expect(html).toContain('alt="Nomada хяналтын самбар"')
    expect(html).toMatch(/srcSet="[^"]*\/_next\/image\?url=%2Fapi%2Fmedia%2Ffile%2Fcover\.jpg/)
    expect(html).toContain('sizes="100vw"')
    expect(html).toContain('loading="lazy"')
  })

  it('priority үед eager + fetchpriority=high', () => {
    const html = renderToStaticMarkup(
      createElement(ImageSlot, {
        src: '/api/media/file/a.jpg',
        alt: '',
        sizes: '50vw',
        priority: true,
      }),
    )
    expect(html).toContain('loading="eager"')
    expect(html).toMatch(/fetchPriority="high"/i)
  })

  it('зураггүй үед харьцаатай хоосон слот (CLS 0)', () => {
    const html = renderToStaticMarkup(
      createElement(ImageSlot, { alt: 'Карт', ratio: 'card', sizes: '100vw' }),
    )
    expect(html).toContain('aspect-ratio:4 / 3')
    expect(html).not.toContain('<img')
  })
})
