import { expect, test } from '@playwright/test'

/**
 * Англи хувилбар (/en), hreflang, robots, sitemap (4-р шат). Өгөгдөл: tests/fixtures/e2e.ts —
 * Nomada, «about» хуудас, цэс англиар нийтлэгдсэн; Урхин захидал, тэмдэглэл англи текстэй ч
 * «Англиар нийтлэх» сонгоогүй тул англид харагдахгүй.
 */

const BASE = 'http://localhost:3100'

test('/en: html lang, англи цэс, хэл солих, hreflang', async ({ request }) => {
  const res = await request.get('/en')
  expect(res.status()).toBe(200)
  expect(res.headers()['cache-control']).toContain('s-maxage')
  const html = await res.text()
  expect(html).toMatch(/<html[^>]*lang="en"/)
  expect(html).toContain('Skip to content')
  expect(html).toMatch(/href="\/en\/work"[^>]*>Work/)
  expect(html).toMatch(/href="\/en\/contact"[^>]*>(?:<[^>]+>)*Get in touch/)
  expect(html).toContain('href="/en/work/nomada"')
  expect(html).not.toContain('href="/work/nomada"')
  // Монгол хувилбар руу шилжих товч.
  expect(html).toMatch(/<a[^>]+hrefLang="mn"[^>]*>|<a[^>]+href="\/"[^>]+lang="mn"/)
  expect(html).toContain(`<link rel="alternate" hrefLang="mn" href="${BASE}"`)
  expect(html).toContain(`<link rel="alternate" hrefLang="en" href="${BASE}/en"`)
  expect(html).toContain(`<link rel="alternate" hrefLang="x-default" href="${BASE}"`)
})

test('монгол нүүр: lang="mn", англи хувилбарын hreflang', async ({ request }) => {
  const html = await (await request.get('/')).text()
  expect(html).toMatch(/<html[^>]*lang="mn"/)
  expect(html).toContain(`<link rel="alternate" hrefLang="en" href="${BASE}/en"`)
})

test('/en/work: зөвхөн орчуулсан төсөл', async ({ request }) => {
  const res = await request.get('/en/work')
  expect(res.status()).toBe(200)
  const html = await res.text()
  expect(html).toContain('href="/en/work/nomada"')
  expect(html).not.toContain('trap-mail')
  expect(html).not.toContain('Урхин захидал')
  // Англи текстэй ч «Англиар нийтлэх» сонгоогүй.
  expect(html).not.toContain('Trap Mail')
})

test('/en/work/nomada: англи агуулга, canonical, hreflang', async ({ request }) => {
  const res = await request.get('/en/work/nomada')
  expect(res.status()).toBe(200)
  const html = await res.text()
  expect(html).toMatch(/<html[^>]*lang="en"/)
  expect(html).toContain('Fleet tracking for 20,000 vehicles')
  expect(html).toContain(`<link rel="canonical" href="${BASE}/en/work/nomada"`)
  expect(html).toContain(`hrefLang="mn" href="${BASE}/work/nomada"`)
  expect(html).toContain('href="/en/contact?intent=project"')
  // Кейсийн товч англиар; хоосон «My part» мөр гарахгүй, монгол утга орохгүй.
  expect(html).toContain('aria-label="In short"')
  expect(html).toMatch(/<strong>For:<\/strong> (<!-- -->)?Fleet operators/)
  expect(html).not.toContain('My part:')
  expect(html).not.toContain('Тээврийн компани')
})

test('/en/about: CMS хуудас англиар', async ({ request }) => {
  const res = await request.get('/en/about')
  expect(res.status()).toBe(200)
  const html = await res.text()
  expect(html).toContain('<em>me</em>')
  expect(html).toContain('<meta name="description" content="About me description"/>')
  expect(html).toContain(`hrefLang="mn" href="${BASE}/about"`)
})

for (const path of ['/en/work/trap-mail', '/en/notes/supabase-free-tier', '/en/no-such-page']) {
  test(`${path} (орчуулаагүй / байхгүй) → англи 404, монгол руу буцахгүй`, async ({ request }) => {
    const res = await request.get(path)
    expect(res.status()).toBe(404)
    const html = await res.text()
    expect(html).toContain('noindex')
    expect(html).toContain('This page was')
    expect(html).not.toContain('Урхин захидал')
    expect(html).not.toContain('Supabase-ийн үнэгүй багцад багтаах')
    expect(html).not.toContain('Trap Mail')
    expect(html).not.toContain('Fitting the Supabase free tier')
  })
}

test('/en/contact: англи маягт, хэлний нуугдмал талбар', async ({ request }) => {
  const res = await request.get('/en/contact')
  expect(res.status()).toBe(200)
  const html = await res.text()
  expect(html).toContain('What would you like to talk about?')
  expect(html).toContain('name="locale" value="en"')
  expect(html).toContain('Send request')
})

test('англи маягт: алдааны мессеж англиар', async ({ request }) => {
  const html = await (await request.get('/en/contact')).text()
  const multipart: Record<string, string> = {}
  for (const m of html.matchAll(/<input type="hidden" name="([^"]+)"(?: value="([^"]*)")?\/>/g)) {
    multipart[m[1]] = (m[2] ?? '').replace(/&quot;/g, '"').replace(/&amp;/g, '&')
  }
  const res = await request.post('/en/contact', {
    multipart: {
      ...multipart,
      intent: 'hi',
      name: 'Bat',
      email: 'bad',
      message: 'x',
      consent: 'on',
    },
    headers: { Origin: BASE, 'X-Forwarded-For': '198.51.100.60' },
  })
  const out = await res.text()
  expect(out).toContain('This email address looks wrong')
  expect(out).toContain('Please fix the highlighted fields.')
})

test('robots.txt: нээлт хүртэл бүгдийг хаана', async ({ request }) => {
  const res = await request.get('/robots.txt')
  expect(res.status()).toBe(200)
  const txt = await res.text()
  expect(txt).toMatch(/User-Agent: \*\s+Disallow: \//)
  expect(txt).not.toContain('Sitemap:')
})

test('sitemap.xml: нээлт хүртэл хоосон', async ({ request }) => {
  const res = await request.get('/sitemap.xml')
  expect(res.status()).toBe(200)
  const xml = await res.text()
  expect(xml).toContain('<urlset')
  expect(xml).not.toContain('<loc>')
})

test('орчуулаагүй төслийн EN товч 404 биш англи жагсаалт руу', async ({ request }) => {
  const langHref = async (path: string) => {
    const html = await (await request.get(path)).text()
    return /<a href="([^"]+)"[^>]*hrefLang="(?:en|mn)"/.exec(html)?.[1]
  }
  // trap-mail англиар орчуулаагүй (жишээ өгөгдөл), nomada орчуулсан.
  expect(await langHref('/work/trap-mail')).toBe('/en/work')
  expect(await langHref('/work/nomada')).toBe('/en/work/nomada')
  expect(await langHref('/en/work/nomada')).toBe('/work/nomada')
  for (const path of ['/work/trap-mail', '/work/nomada', '/notes', '/contact']) {
    const href = await langHref(path)
    expect((await request.get(href!)).status(), `${path} → ${href}`).toBe(200)
  }
})
