import { expect, test } from '@playwright/test'

/** CV (PDF) татах блок: tests/fixtures/e2e.ts — «about» хуудсанд зөвхөн монгол CV. */

test('/about: CV татах товч, PDF-ийн хэмжээ', async ({ request }) => {
  const html = await (await request.get('/about')).text()
  expect(html).toMatch(
    /<a[^>]+href="\/api\/documents\/file\/chuka-cv\.pdf"[^>]*download="chuka-cv\.pdf"|<a[^>]+download="chuka-cv\.pdf"[^>]*href="\/api\/documents\/file\/chuka-cv\.pdf"/,
  )
  expect(html).toContain('CV татах')
  expect(html).toMatch(/PDF · (<!-- -->)?1 KB/)
})

test('/en/about: англи CV-гүй тул блок харагдахгүй', async ({ request }) => {
  const html = await (await request.get('/en/about')).text()
  expect(html).not.toContain('Download CV')
  expect(html).not.toContain('Résumé')
  expect(html).not.toContain('/api/documents/')
})

test('PDF файл: зөв төрөл, скрипт ажиллахгүй CSP, индекслэгдэхгүй', async ({ request }) => {
  const res = await request.get('/api/documents/file/chuka-cv.pdf')
  expect(res.status()).toBe(200)
  expect(res.headers()['content-type']).toContain('application/pdf')
  expect(res.headers()['content-security-policy']).toContain("default-src 'none'")
  expect(res.headers()['x-robots-tag']).toContain('noindex')
  expect((await res.body()).subarray(0, 5).toString('latin1')).toBe('%PDF-')
})
