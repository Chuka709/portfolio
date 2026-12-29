import React from 'react'

import { safeHref } from '@/lib/ui'

import styles from './CaseMeta.module.css'

export type CaseMetaItem =
  | { label: string; value: React.ReactNode }
  | { label: string; links: { label: string; href: string }[] }

/** Кейс хуудасны мета мэдээлэл (Миний үүрэг, Баг, Хугацаа, Стек, Холбоос) — <dl>. */
export function CaseMeta({ items }: { items: CaseMetaItem[] }) {
  return (
    <dl className={styles.meta}>
      {items.map((item) => (
        <div key={item.label}>
          <dt className={styles.term}>{item.label}</dt>
          <dd className={styles.value}>
            {'links' in item
              ? item.links.map((l) => {
                  const href = safeHref(l.href)
                  return href ? (
                    <a key={l.href} href={href} rel="noopener noreferrer">
                      {l.label}
                    </a>
                  ) : null
                })
              : item.value}
          </dd>
        </div>
      ))}
    </dl>
  )
}
