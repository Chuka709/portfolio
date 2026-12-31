/**
 * Тэмдэглэлийн RSS 2.0 (хэл тус бүрээр). Цэвэр функц: XML-ийг escape хийж, зөвхөн өгсөн
 * (нийтлэгдсэн) тэмдэглэлээс бүтээнэ. Агуулга биш, гарчиг ба товч л (хөнгөн, хувийн зүйлгүй).
 */
export type FeedNote = { slug: string; title: string; excerpt?: string | null; publishedAt: string }

export const FEED_LIMIT = 30

const esc = (s: string) =>
  s
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')

const rfc822 = (iso: string) => {
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? null : d.toUTCString()
}

export function buildFeed({
  base,
  locale,
  title,
  description,
  notes,
}: {
  /** Сайтын хаяг, жишээ: https://munkhly.com (төгсгөлийн / -гүй). */
  base: string
  locale: 'mn' | 'en'
  title: string
  description: string
  notes: readonly FeedNote[]
}): string {
  const prefix = locale === 'en' ? '/en' : ''
  const listUrl = `${base}${prefix}/notes`
  const items = notes
    .filter((n) => rfc822(n.publishedAt) && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(n.slug))
    .slice(0, FEED_LIMIT)
  const last = items[0] ? rfc822(items[0].publishedAt) : null
  const body = items
    .map((n) => {
      const url = `${listUrl}/${n.slug}`
      return [
        '    <item>',
        `      <title>${esc(n.title)}</title>`,
        `      <link>${esc(url)}</link>`,
        `      <guid isPermaLink="true">${esc(url)}</guid>`,
        `      <pubDate>${rfc822(n.publishedAt)}</pubDate>`,
        n.excerpt ? `      <description>${esc(n.excerpt)}</description>` : '',
        '    </item>',
      ]
        .filter(Boolean)
        .join('\n')
    })
    .join('\n')
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    `    <title>${esc(title)}</title>`,
    `    <link>${esc(listUrl)}</link>`,
    `    <description>${esc(description)}</description>`,
    `    <language>${locale}</language>`,
    `    <atom:link href="${esc(`${listUrl}/rss.xml`)}" rel="self" type="application/rss+xml"/>`,
    last ? `    <lastBuildDate>${last}</lastBuildDate>` : '',
    body,
    '  </channel>',
    '</rss>',
    '',
  ]
    .filter((l) => l !== '')
    .join('\n')
}
