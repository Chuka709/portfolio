import Link from 'next/link'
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
export function IndexRow({ project, href }: { project: ProjectSummary; href: string }) {
  return (
    <li data-cat={project.category?.slug}>
      <Link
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
        </span>
        <span className={styles.end}>
          <StatusLabel status={project.status} />
          {project.year && <span aria-hidden="true">·</span>}
          {project.year}
        </span>
      </Link>
    </li>
  )
}
