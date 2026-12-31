import { expect, test } from '@playwright/test'

/**
 * Хуваалцах зураг: хуудас бүр өөрийн автомат зургийг заана, зураг static PNG 1200×630,
 * өөр домэйноос (Facebook, LinkedIn) харуулж болно, зөвхөн нийтлэгдсэн агуулга.
 */
const ogImage = (html: string) =>
  html.match(/<meta property="og:image" content="([^"]+)"/)?.[1] ?? null

const PAGES: [string, string][] = [
  ['/', '/og/mn/site'],
  ['/en', '/og/en/site'],
  ['/work', '/og/mn/work'],
  ['/notes', '/og/mn/notes'],
  ['/contact', '/og/mn/contact'],
  ['/work/nomada', '/og/mn/work/nomada'],
  ['/en/work/nomada', '/og/en/work/nomada'],
  ['/notes/supabase-free-tier', '/og/mn/notes/supabase-free-tier'],
  ['/about', '/og/mn/page/about'],
]

test('хуудас бүр өөрийн хуваалцах зургийг заана, X том зурагтай', async ({ request }) => {
  for (const [page, og] of PAGES) {
    const html = await (await request.get(page)).text()
    expect(new URL(ogImage(html) ?? '', 'http://x').pathname, page).toBe(og)
    expect(html, page).toContain('<meta property="og:image:width" content="1200"/>')
    expect(html, page).toContain('<meta name="twitter:card" content="summary_large_image"/>')
  }
})

test('зураг: PNG 1200×630, static, өөр домэйноос харуулж болно', async ({ request }) => {
  for (const [, og] of PAGES) {
    const res = await request.get(og)
    expect(res.status(), og).toBe(200)
    expect(res.headers()['content-type'], og).toBe('image/png')
    expect(res.headers()['x-nextjs-cache'], og).toBe('HIT')
    expect(res.headers()['cross-origin-resource-policy'], og).toBe('cross-origin')
    expect(res.headers()['x-robots-tag'], og).toBe('noindex')
    const buf = await res.body()
    expect(buf.subarray(1, 4).toString(), og).toBe('PNG')
    expect([buf.readUInt32BE(16), buf.readUInt32BE(20)], og).toEqual([1200, 630])
  }
})

test('зураг: ноорог, буруу зам, буруу хэлд 404', async ({ request }) => {
  for (const path of [
    '/og/mn/work/secret-draft',
    '/og/mn/work/does-not-exist',
    '/og/xx/site',
    '/og/mn/work/nomada/extra',
    '/og/mn/work/NOMADA',
    '/og/mn/page/home',
    '/og/mn/unknown',
  ]) {
    expect((await request.get(path)).status(), path).toBe(404)
  }
})
