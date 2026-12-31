import React from 'react'

import { cssIdent, safeHref } from '@/lib/ui'

import styles from './IndexRow.module.css'
import type { ProjectSummary } from './ProjectCard'
import { StatusLabel } from './StatusLabel'

/** Индекс мөрүүдийн жагсаалт (<ul>); дотор нь IndexRow-уудыг <li>-д хийнэ. */
export function IndexList({ children, label }: { children: React.ReactNode; label?: string }) {
  return (
    <ul className={styles.list} aria-label={label}>
      {children}
    </ul>
  )
}

/** Төслүүдийн «Жагсаалт» харагдацын мөр: дугаар, нэр + стек, төлөв · он. */
export function IndexRow({
  project,
  href,
  locale = 'mn',
}: {
  project: ProjectSummary
  href: string
  locale?: 'mn' | 'en'
}) {
  return (
    <li data-cat={project.category?.slug}>
      <a
        href={safeHref(href) ?? '#'}
        className={styles.row}
        style={{ viewTransitionName: cssIdent('card', project.slug) }}
      >
        <span className={styles.num}>{project.number}</span>
        <span className={styles.main}>
          <strong className={styles.name}>{project.title}</strong>
          {project.stack && project.stack.length > 0 && (
            <span className={styles.sub}>{project.stack.join(' · ')}</span>
          )}
          {project.result && (
            <span className={styles.sub}>
              <strong className={styles.value}>{project.result.value}</strong>{' '}
              {project.result.label}
            </span>
          )}
        </span>
        <span className={styles.end}>
          <StatusLabel status={project.status} locale={locale} />
          {project.year && <span aria-hidden="true">·</span>}
          {project.year}
        </span>
      </a>
    </li>
  )
}
