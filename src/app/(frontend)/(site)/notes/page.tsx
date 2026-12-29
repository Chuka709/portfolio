import type { Metadata } from 'next'
import React from 'react'

import { FilterGroup } from '@/components/ui/FilterGroup'
import { NoteRow } from '@/components/ui/NoteRow'
import type { CategoryRef } from '@/components/ui/types'
import { pageMetadata } from '@/lib/metadata'
import { getPublishedNotes } from '@/lib/notesData'

import styles from './notes.module.css'

/** Тэмдэглэлүүд шинээс нь. Static + ISR; төсөлтэй холбогдсон бол ангиллаар шүүнэ. */
export const revalidate = 86400

const TITLE = 'Тэмдэглэл'
const DESCRIPTION = 'Төсөл бүр дээр юу сурсан, ямар шийдэл гаргасан тухай богино тэмдэглэлүүд.'

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata({ title: TITLE, description: DESCRIPTION, path: '/notes' })
}

async function load() {
  try {
    return await getPublishedNotes('mn')
  } catch (error) {
    if (process.env.NODE_ENV === 'production') throw error
    return []
  }
}

export default async function NotesPage() {
  const notes = await load()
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
      <p className="eyebrow">Тэмдэглэл</p>
      <h1 className={`display ${styles.title} rise-t`}>Бүтээх явцын тэмдэглэл</h1>
      <p className="lead">{DESCRIPTION}</p>
      {notes.length === 0 ? (
        <p className={styles.empty}>Нийтлэгдсэн тэмдэглэл одоогоор алга.</p>
      ) : (
        <>
          {filterable && (
            <div className={styles.filter}>
              <FilterGroup targetId="notes" options={[...cats.values()]} noun="тэмдэглэл" />
            </div>
          )}
          <ul id="notes" className={styles.list}>
            {notes.map((n) => (
              <li key={n.slug}>
                <NoteRow note={n} href={`/notes/${encodeURIComponent(n.slug)}`} headingLevel={2} />
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}
