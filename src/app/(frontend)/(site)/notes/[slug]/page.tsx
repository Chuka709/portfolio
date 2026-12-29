import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import React from 'react'

import { RichTextContent } from '@/components/blocks/RichTextContent'
import { ImageSlot } from '@/components/ui/ImageSlot'
import { pageMetadata } from '@/lib/metadata'
import { getPublishedNote, getPublishedNotes } from '@/lib/notesData'
import type { Media } from '@/payload-types'

import styles from './note.module.css'

/** Нэг тэмдэглэл. Static + ISR; зөвхөн нийтлэгдсэн. Клиент JS нэмэхгүй. */
export const revalidate = 86400

type Params = Promise<{ slug: string }>

const dateFmt = new Intl.DateTimeFormat('mn-MN', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  timeZone: 'Asia/Ulaanbaatar',
})

export async function generateStaticParams() {
  try {
    return (await getPublishedNotes('mn')).map((n) => ({ slug: n.slug }))
  } catch (error) {
    if (process.env.NODE_ENV === 'production') throw error
    return []
  }
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params
  const note = await getPublishedNote(slug, 'mn')
  if (!note) return { title: 'Тэмдэглэл олдсонгүй', robots: { index: false, follow: false } }
  const meta = await pageMetadata({
    title: note.post.title,
    description: note.post.excerpt,
    path: `/notes/${note.post.slug}`,
    ogImage: note.post.cover,
  })
  return {
    ...meta,
    openGraph: {
      ...meta.openGraph,
      type: 'article',
      publishedTime: note.post.publishedAt ?? undefined,
    },
  }
}

const jsonLd = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c')

export default async function NotePage({ params }: { params: Params }) {
  const { slug } = await params
  const note = await getPublishedNote(slug, 'mn')
  if (!note) notFound()
  const { post, projects, minutes } = note
  const cover = post.cover && typeof post.cover === 'object' ? (post.cover as Media) : null
  const date = post.publishedAt ? new Date(post.publishedAt) : null
  const serverUrl = (process.env.NEXT_PUBLIC_SERVER_URL || '').replace(/\/$/, '')

  return (
    <article className={`wrap ${styles.page}`}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd({
            '@context': 'https://schema.org',
            '@type': 'BlogPosting',
            headline: post.title,
            description: post.excerpt ?? undefined,
            datePublished: post.publishedAt ?? undefined,
            dateModified: post.updatedAt,
            url: `${serverUrl}/notes/${post.slug}`,
            inLanguage: 'mn',
          }),
        }}
      />
      <header className={styles.head}>
        <nav aria-label="Замын мөр" className={styles.crumbs}>
          <a href="/">Нүүр</a>
          <span aria-hidden="true">/</span>
          <a href="/notes">Тэмдэглэл</a>
        </nav>
        <h1 className={`display ${styles.title} rise-t`}>{post.title}</h1>
        <p className={styles.meta}>
          {date && <time dateTime={date.toISOString()}>{dateFmt.format(date)}</time>}
          <span aria-hidden="true">·</span>
          <span>{minutes} мин унших</span>
        </p>
        {post.excerpt && <p className="lead">{post.excerpt}</p>}
      </header>
      {cover?.url && (
        <ImageSlot
          className={styles.cover}
          src={cover.sizes?.cover?.url ?? cover.url}
          alt={cover.alt}
          ratio="cover"
          radius="card"
          sizes="(min-width: 760px) 720px, calc(100vw - 40px)"
          priority
        />
      )}
      {post.content && (
        <div className={styles.prose}>
          <RichTextContent data={post.content as unknown as SerializedEditorState} />
        </div>
      )}
      {projects.length > 0 && (
        <aside className={styles.related} aria-labelledby="note-projects">
          <h2 id="note-projects">Холбоотой төсөл</h2>
          <ul>
            {projects.map((p) => (
              <li key={p.slug}>
                <a href={`/work/${encodeURIComponent(p.slug)}`}>{p.title} →</a>
              </li>
            ))}
          </ul>
        </aside>
      )}
      <p className={styles.back}>
        <a href="/notes">← Бүх тэмдэглэл</a>
      </p>
    </article>
  )
}
