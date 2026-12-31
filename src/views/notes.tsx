import type { Metadata } from 'next'
import React from 'react'

import { FilterGroup } from '@/components/ui/FilterGroup'
import { NoteRow } from '@/components/ui/NoteRow'
import type { CategoryRef } from '@/components/ui/types'
import { localePath, t, type Locale } from '@/i18n'
import { pageMetadata } from '@/lib/metadata'
import { ogPath } from '@/lib/og/path'
import { getPublishedNotes } from '@/lib/notesData'

import styles from './notes.module.css'

/** Тэмдэглэлүүд шинээс нь; бүгд төсөлтэй холбогдсон бол ангиллаар шүүнэ. */
export function notesMetadata(locale: Locale): Promise<Metadata> {
  const n = t(locale).notes
  return pageMetadata({
    locale,
    title: n.metaTitle,
    description: n.description,
    path: localePath(locale, '/notes'),
    card: ogPath(locale, 'notes'),
    languages: { mn: '/notes', en: '/en/notes' },
    feed: { url: localePath(locale, '/notes/rss.xml'), title: n.rssTitle },
  })
}

async function load(locale: Locale) {
  try {
    return await getPublishedNotes(locale)
  } catch (error) {
    if (process.env.NODE_ENV === 'production') throw error
    return []
  }
}

export async function NotesView({ locale }: { locale: Locale }) {
  const d = t(locale)
  const notes = await load(locale)
  const cats = new Map<string, { category: CategoryRef; count: number }>()
  for (const n of notes) {
    if (!n.category) continue
    const c = cats.get(n.category.slug)
    cats.set(n.category.slug, { category: n.category, count: (c?.count ?? 0) + 1 })
  }
  // Ангилалгүй тэмдэглэл байвал шүүлтүүр бүгдийг тоолж чадахгүй тул зөвхөн бүгд ангилалтай үед.
  const filterable = cats.size > 1 && notes.every((n) => n.category)

  return (
    <div className={`wrap ${styles.page}`}>
      <p className="eyebrow">{d.notes.eyebrow}</p>
      <h1 className={`display ${styles.title} rise-t`}>{d.notes.title}</h1>
      <p className="lead">{d.notes.description}</p>
      <p className={styles.rss}>
        <a href={localePath(locale, '/notes/rss.xml')} type="application/rss+xml">
          {d.notes.rss}
        </a>
      </p>
      {notes.length === 0 ? (
        <p className={styles.empty}>{d.notes.empty}</p>
      ) : (
        <>
          {filterable && (
            <div className={styles.filter}>
              <FilterGroup
                targetId="notes"
                options={[...cats.values()]}
                noun={d.notes.noun}
                label={d.filter.label}
                allLabel={d.filter.all}
                shownTemplate={d.filter.shown}
              />
            </div>
          )}
          <ul id="notes" className={styles.list}>
            {notes.map((n) => (
              <li key={n.slug}>
                <NoteRow
                  note={n}
                  href={localePath(locale, `/notes/${encodeURIComponent(n.slug)}`)}
                  headingLevel={2}
                  locale={locale}
                />
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}
