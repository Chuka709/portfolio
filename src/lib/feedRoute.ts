import 'server-only'

import { t, type Locale } from '@/i18n'
import { buildFeed } from '@/lib/feed'
import { getPublishedNotes } from '@/lib/notesData'
import { getSiteChrome } from '@/lib/site'

/** /notes/rss.xml ба /en/notes/rss.xml-ийн хариу (static, tag-аар шинэчлэгдэнэ). */
export async function feedResponse(locale: Locale): Promise<Response> {
  const base = (process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000').replace(/\/$/, '')
  let notes: Awaited<ReturnType<typeof getPublishedNotes>> = []
  let siteName = 'Chuka'
  try {
    ;[notes, { siteName }] = await Promise.all([getPublishedNotes(locale), getSiteChrome(locale)])
  } catch (error) {
    if (process.env.NODE_ENV === 'production') throw error
  }
  const n = t(locale).notes
  const xml = buildFeed({
    base,
    locale,
    title: `${n.metaTitle} · ${siteName}`,
    description: n.description,
    notes,
  })
  return new Response(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'X-Robots-Tag': 'noindex',
    },
  })
}
