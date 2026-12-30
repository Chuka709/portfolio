import { gzipSync } from 'node:zlib'

import { expect, test, type APIRequestContext } from '@playwright/test'

/**
 * Нийтийн хуудсууд (4-р шат). Өгөгдөл: tests/fixtures/e2e.ts (build-ээс өмнө ажиллана).
 * HTTP түвшинд: агуулга, static кэш, 404, ноорог алдагдахгүй, metadata, JS хэмжээ.
 */

async function jsSize(request: APIRequestContext, html: string): Promise<number> {
  const srcs = [...html.matchAll(/<script(?![^>]*noModule)[^>]*src="([^"]+\.js)"/g)].map(
    (m) => m[1],
  )
  let total = 0
  for (const src of new Set(srcs)) total += gzipSync(await (await request.get(src)).body()).length
  return total
}

const LIMIT = 140 * 1024

/** <a ...> элемент тухайн href-тэй, aria-current="page"-тэй эсэх (атрибутын дараалал хамаагүй). */
const currentLink = (html: string, href: string) =>
  [...html.matchAll(/<a\s[^>]*>/g)].some(
    (m) => m[0].includes(`href="${href}"`) && m[0].includes('aria-current="page"'),
  )

test('нүүр: header, footer нь админы цэсээс, блокууд, онцлох төсөл', async ({ request }) => {
  const res = await request.get('/')
  expect(res.status()).toBe(200)
  expect(res.headers()['cache-control']).toContain('s-maxage')
  const html = await res.text()
  expect(html).toMatch(/<header[^>]*>/)
  expect(html).toMatch(/<footer[^>]*>/)
  // Цэс (fixtures): «Миний тухай» нэмэгдсэн, «Тэмдэглэл» (кодын анхдагч) алга; header-ийн товч.
  expect(html).toMatch(/href="\/about"[^>]*>Миний тухай/)
  expect(html).toMatch(/href="\/contact"[^>]*>(?:<[^>]+>)*Холбогдох/)
  expect(html).not.toContain('>Тэмдэглэл<')
  expect(html).toContain('<h1')
  expect(html).toContain('href="/work/nomada"')
  expect(html).not.toContain('secret-draft')
  expect(html).toMatch(/<link rel="canonical" href="http:\/\/localhost:3100\/?"/)
})

test('Төслүүд: ангиллаар бүлэглэсэн, шүүлтүүртэй, ноорог харагдахгүй', async ({ request }) => {
  const res = await request.get('/work')
  expect(res.status()).toBe(200)
  expect(res.headers()['cache-control']).toContain('s-maxage')
  const html = await res.text()
  expect(html).toContain('aria-label="Ангиллаар шүүх"')
  expect(html).toContain('aria-label="Харагдах байдал"')
  expect(html).toMatch(/<section[^>]+data-cat="system"/)
  expect(html).toMatch(/<section[^>]+data-cat="game"/)
  expect(html).toContain('href="/work/nomada"')
  expect(html).toContain('href="/work/trap-mail"')
  expect(html).not.toContain('secret-draft')
  // Header-ийн «Төслүүд» идэвхтэй.
  expect(currentLink(html, '/work')).toBe(true)
  expect(await jsSize(request, html)).toBeLessThan(LIMIT)
})

test('кейс: агуулга, мета, замын мөр, дараагийн төсөл, JSON-LD', async ({ request }) => {
  const res = await request.get('/work/nomada')
  expect(res.status()).toBe(200)
  expect(res.headers()['cache-control']).toContain('s-maxage')
  const html = await res.text()
  expect(html).toContain('<title>Nomada · ')
  expect(html).toContain('<link rel="canonical" href="http://localhost:3100/work/nomada"')
  expect(html).toContain('aria-label="Замын мөр"')
  expect(html).toContain('href="/work?cat=system"')
  for (const id of ['problem', 'solution', 'features', 'screens', 'result']) {
    expect(html).toContain(`id="${id}"`)
  }
  // Кейсийн товч: гурван мөр, дарааллаараа.
  const brief = /<ul aria-label="Товч"[^>]*>(.*?)<\/ul>/s.exec(html)
  expect(brief).not.toBeNull()
  expect(brief![1]).toMatch(
    /Хэнд:.*Тээврийн компани, флотын менежер.*Юу шийдсэн:.*Олон мянган машиныг.*Миний хэсэг:.*Архитектур, бүрэн стек/s,
  )
  // Архитектур бөглөөгүй тул хэсэг ч, агуулгын холбоос ч алга (хоосон хэсэг харуулахгүй).
  expect(html).not.toContain('id="arch"')
  expect(html).toContain('href="https://example.com/"')
  expect(html).toContain('href="/work/trap-mail"')
  expect(html).toContain('href="/contact?intent=project"')
  const ld = /<script type="application\/ld\+json">([^<]*)<\/script>/.exec(html)
  expect(ld).not.toBeNull()
  expect(JSON.parse(ld![1])).toMatchObject({ '@type': 'CreativeWork', name: 'Nomada' })
  // Нүүр зураг LCP: eager + fetchpriority, srcset-тэй.
  expect(html).toMatch(
    /<img[^>]+fetchPriority="high"[^>]*srcSet=|<img[^>]+srcSet=[^>]*fetchPriority="high"/i,
  )
  expect(await jsSize(request, html)).toBeLessThan(LIMIT)
})

test('админаас угсарсан хуудас (/about) блокоор, SEO тайлбартай', async ({ request }) => {
  const res = await request.get('/about')
  expect(res.status()).toBe(200)
  const html = await res.text()
  expect(html).toContain('<em>тухай</em>')
  expect(html).toContain('<meta name="description" content="Миний тухай тайлбар"/>')
  expect(currentLink(html, '/about')).toBe(true)
  expect(currentLink(html, '/work')).toBe(false)
})

for (const path of ['/work/secret-draft', '/draft-page', '/no-such-page', '/a/b', '/work/BAD!']) {
  test(`${path} → 404, индекслэгдэхгүй, ноорог ил гарахгүй`, async ({ request }) => {
    const res = await request.get(path)
    expect(res.status()).toBe(404)
    const html = await res.text()
    expect(html).toContain('Энэ хуудас')
    expect(html).toContain('noindex')
    expect(html).not.toContain('Нууц ноорог')
    expect(html).not.toContain('Ноорог хуудас')
  })
}

test('зургийн оновчлогч төслийн зургийг өгнө (400 биш)', async ({ request }) => {
  const html = await (await request.get('/work')).text()
  const src = html.match(/src="(\/_next\/image\?[^"]+)"/)?.[1]?.replaceAll('&amp;', '&')
  expect(src, 'карт зурагтай').toBeTruthy()
  expect(src).toContain('url=%2Fapi%2Fmedia%2Ffile%2F')
  const res = await request.get(src!)
  expect(res.status()).toBe(200)
  expect(res.headers()['content-type']).toMatch(/^image\//)
})

test('кейс: товч мөр бөглөөгүй бол жагсаалт гарахгүй', async ({ request }) => {
  const html = await (await request.get('/work/trap-mail')).text()
  expect(html).toContain('<h1')
  expect(html).not.toContain('aria-label="Товч"')
})

test('хуудас шилжих: Speculation Rules ба ачаалах тэмдэг HTML-д, static хэвээр', async ({
  request,
}) => {
  for (const path of ['/', '/work', '/en', '/contact']) {
    const res = await request.get(path)
    expect(res.status()).toBe(200)
    expect(res.headers()['cache-control']).toContain('s-maxage')
    const html = await res.text()
    expect(html.match(/<script type="speculationrules">/g)).toHaveLength(1)
    expect(html).toContain('"eagerness":"moderate"')
    expect(html).toContain('"/admin/*"')
    expect(html).toMatch(/<div class="nav-loader" aria-hidden="true">/)
  }
})
