import React from 'react'

import { safeHref } from '@/lib/ui'

import { CategoryChip } from './CategoryChip'
import styles from './NoteRow.module.css'
import type { CategoryRef } from './types'

export type NoteSummary = {
  slug: string
  title: string
  excerpt?: string | null
  /** ISO огноо. */
  publishedAt: string
  readingMinutes?: number | null
  projectName?: string | null
  category?: CategoryRef | null
}

const fmt = (locale: 'mn' | 'en') =>
  new Intl.DateTimeFormat(locale === 'en' ? 'en-GB' : 'mn-MN', {
    year: 'numeric',
    month: locale === 'en' ? 'short' : '2-digit',
    day: '2-digit',
    timeZone: 'Asia/Ulaanbaatar',
  })

/** Тэмдэглэлийн мөр (Тэмдэглэл хуудас, нүүрний сүүлийн тэмдэглэл). */
export function NoteRow({
  note,
  href,
  headingLevel = 3,
  locale = 'mn',
}: {
  locale?: 'mn' | 'en'
  note: NoteSummary
  href: string
  headingLevel?: 2 | 3
}) {
  const H = `h${headingLevel}` as 'h2' | 'h3'
  const date = new Date(note.publishedAt)
  const valid = !Number.isNaN(date.getTime())
  return (
    <article data-cat={note.category?.slug}>
      <a href={safeHref(href) ?? '#'} className={styles.row}>
        {valid ? (
          <time className={styles.date} dateTime={date.toISOString()}>
            {fmt(locale).format(date)}
          </time>
        ) : (
          <span className={styles.date} />
        )}
        <span className={styles.body}>
          <H className={styles.title}>{note.title}</H>
          {note.excerpt && <span className={styles.excerpt}>{note.excerpt}</span>}
          <span className={styles.foot}>
            {note.category && (
              <CategoryChip
                category={{ ...note.category, name: note.projectName ?? note.category.name }}
                plain
              />
            )}
            {note.readingMinutes ? (
              <span>{`· ${note.readingMinutes} ${locale === 'en' ? 'min' : 'мин'}`}</span>
            ) : null}
          </span>
        </span>
      </a>
    </article>
  )
}
