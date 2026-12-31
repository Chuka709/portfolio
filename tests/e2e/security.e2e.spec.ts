import { expect, test } from '@playwright/test'

test('нүүр хуудас аюулгүйн толгойтой, static кэштэй', async ({ request }) => {
  const res = await request.get('/')
  expect(res.status()).toBe(200)
  const h = res.headers()
  expect(h['content-security-policy']).toContain("object-src 'none'")
  expect(h['content-security-policy']).toContain("frame-ancestors 'self'")
  expect(h['content-security-policy']).not.toContain('unsafe-eval')
  expect(h['x-content-type-options']).toBe('nosniff')
  expect(h['referrer-policy']).toBe('strict-origin-when-cross-origin')
  expect(h['strict-transport-security']).toContain('max-age=')
  expect(h['x-powered-by']).toBeUndefined()
  expect(h['cache-control']).toContain('s-maxage')
  // JS файлууд integrity (SRI)-тэй.
  expect(await res.text()).toMatch(/<script[^>]+integrity="sha256-/)
})

test('админ хүсэлт бүрт nonce-той CSP авна, кэшлэгдэхгүй', async ({ request }) => {
  const a = await request.get('/admin/login')
  const b = await request.get('/admin/login')
  const cspA = a.headers()['content-security-policy']
  const cspB = b.headers()['content-security-policy']
  expect(cspA).toMatch(/'nonce-[^']+'/)
  expect(cspA).not.toEqual(cspB)
  expect(cspA).not.toContain("'unsafe-inline' 'strict-dynamic'")
  expect(a.headers()['cache-control']).toContain('no-store')
  expect(a.headers()['x-robots-tag']).toContain('noindex')
})

test('GraphQL унтарсан, нэвтрээгүй хүн хэрэглэгчийн жагсаалт авахгүй', async ({ request }) => {
  expect((await request.post('/api/graphql', { data: { query: '{ __typename }' } })).status()).toBe(
    404,
  )
  expect((await request.get('/api/users')).status()).toBe(403)
  expect((await request.get('/api/inquiries')).status()).toBe(403)
})

test('админ сайтын favicon-той, Payload-ийн дүрсгүй', async ({ request }) => {
  // e2e DB-д хэрэглэгч байхгүй тул /admin/login нь «эхний хэрэглэгч» хуудас руу шилждэг;
  // лого, тэмдгийг tests/unit/admin-brand.unit.spec.ts шалгана.
  const html = await (await request.get('/admin/login')).text()
  expect(html).toMatch(/<link[^>]+rel="icon"[^>]+href="\/icon\.svg"/)
  expect(html).not.toContain('payload-favicon')
  expect(html).not.toContain('gravatar.com')
})

test('хоосон сайтад гаднаас эхний admin бүртгүүлэх боломжгүй', async ({ request }) => {
  const res = await request.post('/api/users/first-register', {
    data: { email: 'attacker@example.com', password: 'attacker-password-123' },
  })
  expect([403, 401]).toContain(res.status())
})

test('API хариу скрипт ажиллуулахгүй CSP-тэй', async ({ request }) => {
  const res = await request.get('/api/projects')
  expect(res.headers()['content-security-policy']).toContain("default-src 'none'")
})

test('нүүр хуудасны эхний JS gzip-ээр хязгаараас бага', async ({ request }) => {
  const { gzipSync } = await import('node:zlib')
  const html = await (await request.get('/')).text()
  const srcs = [...html.matchAll(/<script(?![^>]*noModule)[^>]*src="([^"]+\.js)"/g)].map(
    (m) => m[1],
  )
  let total = 0
  for (const src of new Set(srcs)) {
    const body = await (await request.get(src)).body()
    total += gzipSync(body, { level: 9 }).length
  }
  // Зорилт 140 KB (2026.12.29-нд батлав): React 19 + Next.js 16-ийн суурь л ~134.5 KB.
  const LIMIT = 140 * 1024
  console.log(`Нүүр хуудасны JS: ${(total / 1024).toFixed(1)} KB (gzip)`)
  expect(total).toBeLessThan(LIMIT)
})

test('урьдчилан ачаалах фонт 2 файл, нийт 120 KB-аас бага', async ({ request }) => {
  const html = await (await request.get('/')).text()
  const fonts = [...html.matchAll(/<link[^>]+rel="preload"[^>]+as="font"[^>]*>/g)].map(
    (m) => /href="([^"]+)"/.exec(m[0])?.[1] ?? '',
  )
  expect(fonts.length).toBeLessThanOrEqual(2)
  let total = 0
  for (const href of fonts) total += (await (await request.get(href)).body()).length
  console.log(`Урьдчилан ачаалах фонт: ${fonts.length} файл, ${(total / 1024).toFixed(1)} KB`)
  expect(total).toBeLessThan(120 * 1024)
})

test('урьдчилан харах хуудас нэвтрээгүй хүнд 404, кэшлэгдэхгүй', async ({ request }) => {
  const res = await request.get('/preview/pages/home?locale=mn')
  expect(res.status()).toBe(404)
  expect(res.headers()['cache-control'] ?? '').toMatch(/no-store|no-cache|private/)
  const bad = await request.get('/preview/pages/..%2F..%2Fadmin')
  expect(bad.status()).toBe(404)
})

test('брэндийн өнгө өөрчлөөгүй үед нэмэлт style тэмдэглэгээ алга', async ({ request }) => {
  const html = await (await request.get('/')).text()
  expect(html).not.toContain('--brand-')
})

test('товлосон нийтлэлийн cron зөвхөн нууцтай дуудлагад ажиллана', async ({ request }) => {
  const anon = await request.get('/api/payload-jobs/run?queue=default')
  expect([401, 403]).toContain(anon.status())
  const wrong = await request.get('/api/payload-jobs/run?queue=default', {
    headers: { authorization: 'Bearer wrong-secret-wrong-secret-wrong-secret' },
  })
  expect([401, 403]).toContain(wrong.status())
  const secret = process.env.CRON_SECRET
  test.skip(!secret, 'CRON_SECRET тохируулаагүй')
  const ok = await request.get('/api/payload-jobs/run?queue=default', {
    headers: { authorization: `Bearer ${secret}` },
  })
  expect(ok.status()).toBe(200)
})

test('сайтын тэмдэг (favicon) байна: хөтчийн консолд 404 гарахгүй', async ({ request }) => {
  const html = await (await request.get('/')).text()
  const href = html.match(/<link rel="icon" href="([^"]+)"/)?.[1]
  expect(href).toBeTruthy()
  const res = await request.get(href!)
  expect(res.status()).toBe(200)
  expect(res.headers()['content-type']).toContain('image/svg+xml')
})

test('query-ийн утгыг HTML-д буцааж бичихгүй (XSS-ийн эсрэг)', async ({ request }) => {
  const probe = 'zq"x<svg>1'
  for (const path of ['/work?cat=', '/en/work?cat=', '/contact?intent=', '/en/contact?intent=']) {
    const html = await (await request.get(path + encodeURIComponent(probe))).text()
    expect(html, path).not.toContain('zq"x')
    expect(html, path).not.toContain('zq&quot;x')
  }
})

test('нийтийн хуудас бусад сайтаас тусгаарлагдсан (COEP, CORP, COOP)', async ({ request }) => {
  const h = (await request.get('/')).headers()
  expect(h['cross-origin-embedder-policy']).toBe('require-corp')
  expect(h['cross-origin-resource-policy']).toBe('same-origin')
  expect(h['cross-origin-opener-policy']).toBe('same-origin')
  const admin = (await request.get('/admin/login')).headers()
  expect(admin['cross-origin-resource-policy']).toBe('same-origin')
})

test('/healthz: DB хариулбал 200, кэшлэгдэхгүй, дотоод мэдээлэл гаргахгүй', async ({ request }) => {
  const res = await request.get('/healthz')
  expect(res.status()).toBe(200)
  expect(await res.json()).toEqual({ status: 'ok' })
  expect(res.headers()['cache-control']).toContain('no-store')
  expect(res.headers()['x-robots-tag']).toContain('noindex')
  expect(res.headers()['x-content-type-options']).toBe('nosniff')
})

test('статистикийн скрипт Vercel production-оос бусад орчинд алга (консолд 404 гарахгүй)', async ({
  request,
}) => {
  for (const path of ['/', '/work', '/en']) {
    const html = await (await request.get(path)).text()
    expect(html, path).not.toContain('/_vercel/insights')
  }
})

test('статистикийн тоолуур: үргэлж 204, өөр домэйн ба GET-д юу ч задруулахгүй', async ({
  request,
}) => {
  const body = JSON.stringify({ p: '/work/nomada', r: '' })
  const cases: Record<string, string>[] = [
    { origin: 'https://evil.example', 'sec-fetch-site': 'cross-site' },
    { 'sec-fetch-site': 'same-origin', 'user-agent': 'curl/8.0' },
    { 'sec-fetch-site': 'same-origin' },
  ]
  for (const headers of cases) {
    const res = await request.post('/api/pv', { data: body, headers })
    expect(res.status()).toBe(204)
    expect(await res.text()).toBe('')
  }
  expect((await request.get('/api/pv')).status()).toBe(405)
  const html = await (await request.get('/')).text()
  expect(html).toContain("'/api/pv'")
})

test('админы статистик нэвтрээгүй хүнд харагдахгүй', async ({ request }) => {
  // Payload нэвтрэх (эсвэл анхны хэрэглэгч үүсгэх) хуудас руу шилжүүлнэ; тоо огт гарахгүй.
  const res = await request.get('/admin/stats', { maxRedirects: 0 })
  const html = await res.text()
  expect(html).toMatch(/NEXT_REDIRECT;replace;\/admin\/(login|create-first-user)/)
  expect(html).not.toContain('pf-stats-kpi')
  expect(html).not.toContain('Хамгийн их үзсэн')
  expect(res.headers()['cache-control']).toContain('no-store')
})
