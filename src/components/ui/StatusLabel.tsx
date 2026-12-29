import React from 'react'

import { statusInfo } from '@/lib/projectStatus'
import { cx } from '@/lib/ui'

import styles from './StatusLabel.module.css'

/** Төслийн төлөвийн шошго: цэгийн өнгө + нэр. Үл мэдэгдэх төлөвийг харуулахгүй. */
export function StatusLabel({
  status,
  className,
}: {
  status: string | null | undefined
  className?: string
}) {
  const info = statusInfo(status)
  if (!info) return null
  return (
    <span className={cx(styles.status, styles[info.tone], className)}>
      <span className={styles.dot} aria-hidden="true" />
      {info.label}
    </span>
  )
}
