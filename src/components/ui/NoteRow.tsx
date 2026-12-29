import Link from 'next/link'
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

const dateFmt = new Intl.DateTimeFormat('mn-MN', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  timeZone: 'Asia/Ulaanbaatar',
})

/** Тэмдэглэлийн мөр (Тэмдэглэл хуудас, нүүрний сүүлийн тэмдэглэл). */
export function NoteRow({
  note,
  href,
  headingLevel = 3,
}: {
  note: NoteSummary
  href: string
  headingLevel?: 2 | 3
}) {
  const H = `h${headingLevel}` as 'h2' | 'h3'
  const date = new Date(note.publishedAt)
  const valid = !Number.isNaN(date.getTime())
  return (
    <article data-cat={note.category?.slug}>
      <Link href={safeHref(href) ?? '#'} className={styles.row}>
        {valid ? (
          <time className={styles.date} dateTime={date.toISOString()}>
            {dateFmt.format(date)}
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
            {note.readingMinutes ? <span>· {note.readingMinutes} мин</span> : null}
          </span>
        </span>
      </Link>
    </article>
  )
}
