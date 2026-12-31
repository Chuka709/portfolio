import { gzipSync } from 'node:zlib'

import { expect, test, type APIRequestContext } from '@playwright/test'

/** Тэмдэглэл, Холбоо барих (4-р шат). Өгөгдөл: tests/fixtures/e2e.ts. */

test('Тэмдэглэл: жагсаалт, ноорог харагдахгүй', async ({ request }) => {
  const res = await request.get('/notes')
  expect(res.status()).toBe(200)
  expect(res.headers()['cache-control']).toContain('s-maxage')
  const html = await res.text()
  expect(html).toContain('href="/notes/supabase-free-tier"')
  expect(html).toContain('· 2 мин') // ~450 үг
  expect(html).not.toContain('secret-note')
})

test('тэмдэглэл: агуулга escape хийгдсэн, холбоотой төсөл, BlogPosting', async ({ request }) => {
  const res = await request.get('/notes/supabase-free-tier')
  expect(res.status()).toBe(200)
  const html = await res.text()
  expect(html).toContain('<title>Supabase-ийн үнэгүй багцад багтаах · ')
  expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;')
  expect(html).not.toContain('<script>alert(1)</script>')
  expect(html).toContain('href="/work/nomada"')
  expect(html).toContain('"@type":"BlogPosting"')
  expect(html).toContain('property="og:type" content="article"')
})

test('ноорог тэмдэглэл 404', async ({ request }) => {
  expect((await request.get('/notes/secret-note')).status()).toBe(404)
})

/** JS-гүй маягтын илгээлт (progressive enhancement): хуудасны нуугдмал талбаруудыг авна. */
async function submit(
  request: APIRequestContext,
  fields: Record<string, string>,
  { ip, origin = 'http://localhost:3100' }: { ip: string; origin?: string },
) {
  const html = await (await request.get('/contact')).text()
  const multipart: Record<string, string> = {}
  for (const m of html.matchAll(/<input type="hidden" name="([^"]+)"(?: value="([^"]*)")?\/>/g)) {
    multipart[m[1]] = (m[2] ?? '').replace(/&quot;/g, '"').replace(/&amp;/g, '&')
  }
  const res = await request.post('/contact', {
    multipart: { ...multipart, ...fields },
    headers: { Origin: origin, 'X-Forwarded-For': ip },
  })
  return { status: res.status(), html: await res.text() }
}

const good = {
  intent: 'project',
  name: 'Бат',
  email: 'bat@example.com',
  budget: '3 сар',
  message: 'Сайн байна уу, систем хийлгэмээр байна.',
  consent: 'on',
}
// Амжилтын мөр (бичвэр нь клиент бүрэлдэхүүний prop тул хуудсанд үргэлж байдаг; элементийг шалгана).
const SENT = /role="status"[^>]*>Баярлалаа! Таны хүсэлтийг хүлээж авлаа\./

test('Холбоо барих: маягт хүртээмжтэй, анхдагч сонголтгүй, honeypot-той', async ({ request }) => {
  const res = await request.get('/contact')
  expect(res.status()).toBe(200)
  expect(res.headers()['cache-control']).toContain('s-maxage')
  const html = await res.text()
  expect(html).toContain('<legend')
  const radios = [...html.matchAll(/<input[^>]*type="radio"[^>]*>/g)].map((m) => m[0])
  expect(radios.filter((r) => r.includes('name="intent"'))).toHaveLength(4)
  expect(radios.some((r) => r.includes('name="intent"') && r.includes('checked'))).toBe(false)
  expect(html).toContain('name="website"')
  expect(html).toMatch(/<input[^>]*required=""[^>]*name="consent"/)
  // Маягттай ч JS 140 KB-д багтана.
  let js = 0
  for (const src of new Set(
    [...html.matchAll(/<script(?![^>]*noModule)[^>]*src="([^"]+\.js)"/g)].map((m) => m[1]),
  ))
    js += gzipSync(await (await request.get(src)).body(), { level: 9 }).length
  expect(js).toBeLessThan(140 * 1024)
})

test('маягт: буруу утгад алдаа, бичсэн нь хадгалагдана', async ({ request }) => {
  const r = await submit(request, { ...good, email: 'bad' }, { ip: '198.51.100.20' })
  expect(r.html).toContain('Имэйл хаяг буруу байна')
  expect(r.html).toContain('aria-invalid="true"')
  expect(r.html).toContain('value="Бат"')
  expect(r.html).not.toMatch(SENT)
})

test('маягт: зөв утгыг хүлээж авна, IP тутам цагт 3-аас олныг хаана', async ({
  request,
}, testInfo) => {
  // Дахин оролдлого бүр өөр IP (өмнөх оролдлогын хүсэлт тоологдохгүй).
  const ip = `198.51.100.${30 + testInfo.retry}`
  for (let i = 0; i < 3; i++) expect((await submit(request, good, { ip })).html).toMatch(SENT)
  const r = await submit(request, good, { ip })
  expect(r.html).toContain('Хэт олон хүсэлт ирлээ')
  expect(r.html).not.toMatch(SENT)
})

test('маягт: өөр домэйноос (CSRF) илгээх боломжгүй', async ({ request }) => {
  const r = await submit(request, good, { ip: '198.51.100.22', origin: 'https://evil.example' })
  expect(r.status).not.toBe(200)
  expect(r.html).not.toMatch(SENT)
})

test('RSS: монгол feed-д тэмдэглэл, англид англиар нийтлээгүй тэмдэглэл орохгүй', async ({
  request,
}) => {
  const res = await request.get('/notes/rss.xml')
  expect(res.status()).toBe(200)
  expect(res.headers()['content-type']).toContain('application/rss+xml')
  expect(res.headers()['cache-control']).toContain('s-maxage')
  const xml = await res.text()
  expect(xml).toContain('<rss version="2.0"')
  expect(xml).toContain('<link>http://localhost:3100/notes/supabase-free-tier</link>')
  expect(xml).toContain('<language>mn</language>')
  expect(xml).not.toContain('secret-note')
  const en = await (await request.get('/en/notes/rss.xml')).text()
  expect(en).toContain('<language>en</language>')
  expect(en).not.toContain('<item>')
})

test('RSS холбоос тэмдэглэлийн хуудсын head-д', async ({ request }) => {
  const html = await (await request.get('/notes')).text()
  expect(html).toMatch(/<link rel="alternate" type="application\/rss\+xml"[^>]*href="[^"]*\/notes\/rss\.xml"/)
  const en = await (await request.get('/en/notes')).text()
  expect(en).toMatch(/<link rel="alternate" type="application\/rss\+xml"[^>]*href="[^"]*\/en\/notes\/rss\.xml"/)
})
