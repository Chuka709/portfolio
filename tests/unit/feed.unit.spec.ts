import { describe, expect, it } from 'vitest'

import { buildFeed, FEED_LIMIT } from '@/lib/feed'

const base = 'https://munkhly.com'

describe('RSS', () => {
  it('сувгийн мэдээлэл, зүйл бүр үнэмлэхүй холбоостой, огноо RFC 822', () => {
    const xml = buildFeed({
      base,
      locale: 'en',
      title: 'Notes · Chuka',
      description: 'Short notes',
      notes: [{ slug: 'a-b', title: 'Hello', excerpt: 'Hi', publishedAt: '2026-12-20T00:00:00.000Z' }],
    })
    expect(xml).toMatch(/^<\?xml version="1.0" encoding="UTF-8"\?>/)
    expect(xml).toContain('<link>https://munkhly.com/en/notes</link>')
    expect(xml).toContain('<language>en</language>')
    expect(xml).toContain('href="https://munkhly.com/en/notes/rss.xml" rel="self"')
    expect(xml).toContain('<guid isPermaLink="true">https://munkhly.com/en/notes/a-b</guid>')
    expect(xml).toContain('<pubDate>Sun, 20 Dec 2026 00:00:00 GMT</pubDate>')
    expect(xml).toContain('<lastBuildDate>Sun, 20 Dec 2026 00:00:00 GMT</lastBuildDate>')
  })

  it('XML-ийг escape хийж, хяналтын тэмдэгт, буруу slug, огноогүйг хаяна', () => {
    const xml = buildFeed({
      base,
      locale: 'mn',
      title: 'A & B',
      description: '<script>',
      notes: [
        { slug: 'ok', title: '</title><x>"\u0001', excerpt: "it's", publishedAt: '2026-12-01' },
        { slug: '../bad', title: 'bad', publishedAt: '2026-12-01' },
        { slug: 'nodate', title: 'bad', publishedAt: 'nope' },
      ],
    })
    expect(xml).toContain('<title>A &amp; B</title>')
    expect(xml).toContain('<description>&lt;script&gt;</description>')
    expect(xml).toContain('<title>&lt;/title&gt;&lt;x&gt;&quot;</title>')
    expect(xml).toContain('<description>it&apos;s</description>')
    expect(xml).toContain('<link>https://munkhly.com/notes/ok</link>')
    expect(xml).not.toContain('bad')
    expect(xml).not.toContain('\u0001')
  })

  it(`хамгийн ихдээ ${FEED_LIMIT} зүйл`, () => {
    const notes = Array.from({ length: 50 }, (_, i) => ({
      slug: `n${i}`,
      title: `N${i}`,
      publishedAt: '2026-12-01',
    }))
    const xml = buildFeed({ base, locale: 'mn', title: 't', description: 'd', notes })
    expect(xml.match(/<item>/g)).toHaveLength(FEED_LIMIT)
  })
})
