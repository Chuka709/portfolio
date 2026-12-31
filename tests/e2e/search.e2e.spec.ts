import { expect, test } from '@playwright/test'

/** Сайт доторх хайлтын индекс: static, зөвхөн нийтийн агуулга, хэл тус бүрээр. */

test('/search-index/mn: static JSON, ноорог орохгүй, индекслэгдэхгүй', async ({ request }) => {
  const res = await request.get('/search-index/mn')
  expect(res.status()).toBe(200)
  expect(res.headers()['cache-control']).toContain('s-maxage')
  expect(res.headers()['x-robots-tag']).toBe('noindex')
  expect(res.headers()['content-type']).toContain('application/json')
  const body = (await res.json()) as { v: number; items: { k: string; t: string; h: string }[] }
  expect(body.v).toBe(1)
  const hrefs = body.items.map((i) => i.h)
  expect(hrefs).toEqual(
    expect.arrayContaining(['/work/nomada', '/work/trap-mail', '/notes/supabase-free-tier', '/about']),
  )
  expect(JSON.stringify(body)).not.toMatch(/secret|Нууц|Ноорог/)
  expect(hrefs.every((h) => h.startsWith('/') && !h.startsWith('//'))).toBe(true)
})

test('/search-index/en: зөвхөн англиар нийтлэгдсэн', async ({ request }) => {
  const body = (await (await request.get('/search-index/en')).json()) as {
    items: { t: string; h: string }[]
  }
  const hrefs = body.items.map((i) => i.h)
  expect(hrefs).toContain('/en/work/nomada')
  expect(hrefs).toContain('/en/about')
  expect(hrefs.some((h) => h.includes('trap-mail') || h.includes('/notes/'))).toBe(false)
  expect(hrefs.every((h) => h.startsWith('/en'))).toBe(true)
})

test('/search-index/xx → 404', async ({ request }) => {
  expect((await request.get('/search-index/xx')).status()).toBe(404)
})

test('хайх товч header-т, цонхны код анхны JS-д ороогүй', async ({ request }) => {
  const html = await (await request.get('/')).text()
  expect(html).toContain('aria-keyshortcuts="Control+K Meta+K /"')
  const srcs = [...html.matchAll(/<script(?![^>]*noModule)[^>]*src="([^"]+\.js)"/g)].map((m) => m[1])
  for (const src of new Set(srcs)) {
    const js = await (await request.get(src)).text()
    expect(js).not.toContain('aria-activedescendant')
  }
})
