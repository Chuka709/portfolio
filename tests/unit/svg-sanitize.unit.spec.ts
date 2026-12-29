import { describe, expect, it } from 'vitest'

import { sanitizeSvg, SvgSanitizeError } from '@/lib/svgSanitize'

const wrap = (inner: string, attrs = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"${attrs}>${inner}</svg>`

describe('SVG цэвэрлэгч (allowlist)', () => {
  it('энгийн лого хэвээр үлдэнэ', () => {
    const out = sanitizeSvg(wrap('<title>Лого</title><path d="M0 0h10v10z" fill="#2348E8"/>'))
    expect(out).toBe(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><title>Лого</title><path d="M0 0h10v10z" fill="#2348E8"></path></svg>',
    )
  })

  it.each([
    ['script', '<script>alert(1)</script>'],
    [
      'foreignObject',
      '<foreignObject><div xmlns="http://www.w3.org/1999/xhtml">x</div></foreignObject>',
    ],
    ['style', '<style>@import url(https://evil.example/x.css)</style>'],
    ['image', '<image href="https://evil.example/x.png"/>'],
    ['a', '<a href="javascript:alert(1)"><rect width="1" height="1"/></a>'],
    ['animate', '<animate attributeName="href" values="javascript:alert(1)"/>'],
    ['set', '<set attributeName="onmouseover" to="alert(1)"/>'],
    ['iframe', '<iframe src="https://evil.example"/>'],
  ])('%s элемент хасагдана', (_name, inner) => {
    const out = sanitizeSvg(wrap(inner))
    expect(out).not.toMatch(/script|foreignObject|style|<image|<a |animate|<set|iframe|evil|alert/i)
  })

  it('event handler, гадны URL хасагдана', () => {
    const out = sanitizeSvg(
      wrap(
        '<rect width="1" height="1" onload="alert(1)" onclick="x()" fill="url(https://evil.example/#g)" style="fill:red"/>',
        ' onload="alert(1)"',
      ),
    )
    expect(out).not.toMatch(/onload|onclick|evil|style|alert/)
    expect(out).toContain('<rect width="1" height="1">')
  })

  it('дотоод url(#id), href="#id" үлдэнэ; гаднах нь хасагдана', () => {
    const out = sanitizeSvg(
      wrap(
        '<defs><linearGradient id="g"><stop offset="0" stop-color="#000"/></linearGradient></defs>' +
          '<rect fill="url(#g)" width="1" height="1"/><use href="#g"/>' +
          '<use xmlns:xlink="http://www.w3.org/1999/xlink" xlink:href="https://evil.example/a.svg#x"/>',
      ),
    )
    expect(out).toContain('fill="url(#g)"')
    expect(out).toContain('<use href="#g">')
    expect(out).toContain('<linearGradient id="g">')
    expect(out).not.toContain('evil')
  })

  it('javascript:, data: URL-ийг тэмдэгтээр нуусан ч хасна', () => {
    const out = sanitizeSvg(
      wrap('<use href="java&#x09;script:alert(1)"/><rect fill="url(data:image/svg+xml,x)"/>'),
    )
    expect(out).not.toMatch(/javascript|data:|alert/i)
  })

  it('текст escape хийгдэнэ, бусад элементийн текст хаягдана', () => {
    const out = sanitizeSvg(wrap('<text>&lt;script&gt;</text><g>сул текст</g>'))
    expect(out).toContain('<text>&lt;script&gt;</text>')
    expect(out).not.toContain('сул текст')
  })

  it('Inkscape-ийн нэмэлт namespace, тайлбар хасагдана', () => {
    const out = sanitizeSvg(
      '<?xml version="1.0" encoding="UTF-8"?><!-- comment --><svg xmlns="http://www.w3.org/2000/svg" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" inkscape:version="1.3"><inkscape:grid/><rect width="2" height="2"/></svg>',
    )
    expect(out).toBe(
      '<svg xmlns="http://www.w3.org/2000/svg"><rect width="2" height="2"></rect></svg>',
    )
  })

  it.each([
    [
      'DOCTYPE/ENTITY',
      '<!DOCTYPE svg [<!ENTITY x "y">]><svg xmlns="http://www.w3.org/2000/svg">&x;</svg>',
    ],
    ['SVG биш үндэс', '<html><body>x</body></html>'],
    ['namespace-гүй svg', '<svg><rect/></svg>'],
    ['эвдэрсэн XML', '<svg xmlns="http://www.w3.org/2000/svg"><rect></svg>'],
    [
      'UTF-16 зарлал',
      '<?xml version="1.0" encoding="UTF-16"?><svg xmlns="http://www.w3.org/2000/svg"/>',
    ],
    ['хоосон', ''],
  ])('%s → татгалзана', (_n, input) => {
    expect(() => sanitizeSvg(input)).toThrow(SvgSanitizeError)
  })

  it('хэт гүн, хэт том файлыг татгалзана', () => {
    expect(() => sanitizeSvg(wrap('<g>'.repeat(100) + '</g>'.repeat(100)))).toThrow(
      SvgSanitizeError,
    )
    expect(() => sanitizeSvg(Buffer.alloc(1024 * 1024 + 1, 32))).toThrow(SvgSanitizeError)
  })
})
