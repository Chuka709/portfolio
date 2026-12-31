import React from 'react'

import { cssIdent, safeHref } from '@/lib/ui'

import { CategoryChip } from './CategoryChip'
import { Icon } from './Icon'
import { ImageSlot } from './ImageSlot'
import styles from './ProjectCard.module.css'
import { StatusLabel } from './StatusLabel'
import type { CategoryRef } from './types'

export type ProjectSummary = {
  slug: string
  /** Дугаар, жишээ "01". */
  number?: string
  title: string
  summary: string
  year?: string | number | null
  status?: string | null
  stack?: string[]
  category?: CategoryRef | null
  image?: { url?: string | null; alt?: string | null } | null
  /** Эхний «Үр дүн» мөр, жишээ { value: '14', label: 'салбарт ашиглагддаг' }. */
  result?: { value: string; label: string } | null
}

/** Төслийн карт (Төслүүд, нүүрний онцлох хэсэг). Бүхэлдээ нэг холбоос. */
export function ProjectCard({
  project,
  href,
  sizes = '(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw',
  priority,
  showCategory,
  headingLevel = 3,
  locale = 'mn',
}: {
  locale?: 'mn' | 'en'
  project: ProjectSummary
  href: string
  sizes?: string
  priority?: boolean
  showCategory?: boolean
  headingLevel?: 2 | 3 | 4
}) {
  const H = `h${headingLevel}` as 'h2' | 'h3' | 'h4'
  const stack = (project.stack ?? []).slice(0, 3).join(' · ')
  const meta = [project.number, project.year].filter(Boolean).join(' · ')
  const vt = cssIdent('card', project.slug)

  return (
    <a
      href={safeHref(href) ?? '#'}
      className={styles.card}
      data-cat={project.category?.slug}
      style={{ viewTransitionName: vt }}
    >
      <div className={styles.art} style={{ viewTransitionName: cssIdent('art', project.slug) }}>
        <ImageSlot
          src={project.image?.url}
          alt={project.image?.alt ?? ''}
          ratio="card"
          radius="card"
          sizes={sizes}
          priority={priority}
        />
      </div>
      <div className={styles.meta}>
        <span>
          {showCategory && project.category ? (
            <CategoryChip category={project.category} plain />
          ) : (
            meta
          )}
        </span>
        <StatusLabel status={project.status} locale={locale} />
      </div>
      <H className={styles.title}>
        {project.title}
        <Icon name="arrow-right" size={16} className={styles.arrow} />
      </H>
      <p className={styles.summary}>{project.summary}</p>
      {project.result && (
        <p className={styles.result}>
          <strong>{project.result.value}</strong> {project.result.label}
        </p>
      )}
      {stack && <span className={styles.stack}>{stack}</span>}
    </a>
  )
}
