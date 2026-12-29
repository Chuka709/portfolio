import { gzipSync } from 'node:zlib'

import { expect, test } from '@playwright/test'

async function gzSize(
  request: import('@playwright/test').APIRequestContext,
  urls: string[],
): Promise<number> {
  let total = 0
  for (const u of new Set(urls))
    total += gzipSync(await (await request.get(u)).body(), { level: 9 }).length
  return total
}

const scripts = (html: string) =>
  [...html.matchAll(/<script(?![^>]*noModule)[^>]*src="([^"]+\.js)"/g)].map((m) => m[1])
const styles = (html: string) =>
  [...html.matchAll(/<link[^>]+rel="stylesheet"[^>]*href="([^"]+\.css)"/g)].map((m) => m[1])

test('дизайн системийн хуудас static, индекслэгдэхгүй, бүрэлдэхүүн бүгд байна', async ({
  request,
}) => {
  const res = await request.get('/design-system')
  expect(res.status()).toBe(200)
  expect(res.headers()['cache-control']).toContain('s-maxage')
  const html = await res.text()
  expect(html).toContain('name="robots" content="noindex, nofollow"')
  for (const s of [
    'aria-label="Ангиллаар шүүх"', // шүүлтүүр
    'aria-controls="site-menu"', // утасны цэс
    'Хөдөлгөөнийг багасгах', // footer-ийн сонголт
    'Өнгөний горим', // footer: Систем / Цайвар / Бараан
    'Бараан горим руу шилжих', // header-ийн товч
    'aria-invalid="true"', // маягтын алдаа
    'aria-describedby="field-email-error"',
    '<dl', // кейсийн мета
  ]) {
    expect(html).toContain(s)
  }
})

test('CMS-ийн аюултай холбоос (javascript:) HTML-д орохгүй', async ({ request }) => {
  const html = await (await request.get('/design-system')).text()
  expect(html).not.toMatch(/href="\s*javascript:/i)
})

test('гадны домэйноос нөөц татахгүй (фонт, скрипт, CSS бүгд өөрийн)', async ({ request }) => {
  const html = await (await request.get('/design-system')).text()
  // Ачаалагддаг нөөц: <script src>, <img src/srcset>, <link rel=stylesheet|preload|icon>.
  const loaded = [
    ...[...html.matchAll(/<(?:script|img|source|video|iframe)[^>]+src="([^"]+)"/g)].map(
      (m) => m[1],
    ),
    ...[...html.matchAll(/<link[^>]+rel="(?:stylesheet|preload|modulepreload|icon)"[^>]*>/g)].map(
      (m) => /href="([^"]+)"/.exec(m[0])?.[1] ?? '',
    ),
  ]
  expect(loaded.length).toBeGreaterThan(3)
  const external = loaded.filter((u) => /^(https?:)?\/\//.test(u))
  expect(external).toEqual([])
})

test('өнгөний горим ба «хөдөлгөөн багасгах» эхний зурагдалтаас өмнө сэргээгдэнэ', async ({
  request,
}) => {
  const html = await (await request.get('/')).text()
  const head = html.slice(0, html.indexOf('</head>'))
  expect(head).toContain("getItem('theme')")
  expect(head).toContain("getItem('motion')")
  // Анхдагч нь төхөөрөмжийн тохиргоо: сервер горимыг HTML-д хатуу бичихгүй.
  expect(html).not.toMatch(/<html[^>]+data-theme=/)
  expect(head).toContain('name="color-scheme" content="light dark"')
  expect(head).toMatch(/name="theme-color"[^>]+media="\(prefers-color-scheme: dark\)"/)
})

test('CSS ба бүрэлдэхүүн хэсгийн JS-ийн хэмжээ хязгаар дотор', async ({ request }) => {
  const home = await (await request.get('/')).text()
  const ds = await (await request.get('/design-system')).text()
  const homeCss = await gzSize(request, styles(home))
  const dsCss = await gzSize(request, styles(ds))
  const homeJs = await gzSize(request, scripts(home))
  const dsJs = await gzSize(request, scripts(ds))
  console.log(
    `CSS: нүүр ${(homeCss / 1024).toFixed(1)} KB, дизайн систем ${(dsCss / 1024).toFixed(1)} KB · ` +
      `JS: нүүр ${(homeJs / 1024).toFixed(1)} KB, дизайн систем ${(dsJs / 1024).toFixed(1)} KB (gzip)`,
  )
  expect(homeCss).toBeLessThan(10 * 1024)
  expect(dsCss).toBeLessThan(20 * 1024)
  // Бүх бүрэлдэхүүн хэсэг (цэс, шүүлтүүр, хөдөлгөөний сонголт, имэйл хуулах) нийлээд ≤ 8 KB нэмэгдэнэ.
  expect(dsJs - homeJs).toBeLessThan(8 * 1024)
})
