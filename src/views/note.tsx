import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import React from 'react'

import { RichTextContent } from '@/components/blocks/RichTextContent'
import { ImageSlot } from '@/components/ui/ImageSlot'
import { localePath, t, type Locale } from '@/i18n'
import { pageMetadata } from '@/lib/metadata'
import { ogPath } from '@/lib/og/path'
import { getPublishedNote, getPublishedNotes } from '@/lib/notesData'
import type { Media } from '@/payload-types'

import styles from './note.module.css'

/** Нэг тэмдэглэл. Зөвхөн нийтлэгдсэн. Клиент JS нэмэхгүй. */
export type NoteParams = Promise<{ slug: string }>

const fmt = (locale: Locale) =>
  new Intl.DateTimeFormat(t(locale).dateLocale, {
    year: 'numeric',
    month: locale === 'en' ? 'long' : '2-digit',
    day: '2-digit',
    timeZone: 'Asia/Ulaanbaatar',
  })

export async function noteParams(locale: Locale) {
  try {
    return (await getPublishedNotes(locale)).map((n) => ({ slug: n.slug }))
  } catch (error) {
    if (process.env.NODE_ENV === 'production') throw error
    return []
  }
}

export async function noteMetadata(params: NoteParams, locale: Locale): Promise<Metadata> {
  const { slug } = await params
  const [note, other] = await Promise.all([
    getPublishedNote(slug, locale),
    getPublishedNote(slug, locale === 'en' ? 'mn' : 'en'),
  ])
  if (!note) return { title: t(locale).notes.notFound, robots: { index: false, follow: false } }
  const path = `/notes/${note.post.slug}`
  const meta = await pageMetadata({
    locale,
    title: note.post.title,
    description: note.post.excerpt,
    path: localePath(locale, path),
    card: ogPath(locale, 'notes', note.post.slug),
    languages: other ? { mn: path, en: localePath('en', path) } : undefined,
    feed: { url: localePath(locale, '/notes/rss.xml'), title: t(locale).notes.rssTitle },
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

export async function NoteView({ params, locale }: { params: NoteParams; locale: Locale }) {
  const { slug } = await params
  const note = await getPublishedNote(slug, locale)
  if (!note) notFound()
  const d = t(locale)
  const L = (p: string) => localePath(locale, p)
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
            url: `${serverUrl}${L(`/notes/${post.slug}`)}`,
            inLanguage: locale,
          }),
        }}
      />
      <header className={styles.head}>
        <nav aria-label={d.breadcrumb} className={styles.crumbs}>
          <a href={L('/')}>{d.home}</a>
          <span aria-hidden="true">/</span>
          <a href={L('/notes')}>{d.notes.eyebrow}</a>
        </nav>
        <h1 className={`display ${styles.title} rise-t`}>{post.title}</h1>
        <p className={styles.meta}>
          {date && <time dateTime={date.toISOString()}>{fmt(locale).format(date)}</time>}
          <span aria-hidden="true">·</span>
          <span>{d.readMinutes(minutes)}</span>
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
          <RichTextContent
            data={post.content as unknown as SerializedEditorState}
            locale={locale}
          />
        </div>
      )}
      {projects.length > 0 && (
        <aside className={styles.related} aria-labelledby="note-projects">
          <h2 id="note-projects">{d.notes.relatedProject}</h2>
          <ul>
            {projects.map((p) => (
              <li key={p.slug}>
                <a href={L(`/work/${encodeURIComponent(p.slug)}`)}>{p.title} →</a>
              </li>
            ))}
          </ul>
        </aside>
      )}
      <p className={styles.back}>
        <a href={L('/notes')}>{d.notes.all}</a>
      </p>
    </article>
  )
}
