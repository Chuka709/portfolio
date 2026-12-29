import React from 'react'

import { categoryStyle, cx } from '@/lib/ui'

import styles from './CategoryChip.module.css'
import type { CategoryRef } from './types'

/**
 * Ангиллын шошго: өнгөт цэг + нэр (өнгөөр л биш, нэрээр нь ч ялгана).
 * plain = дэвсгэргүй, цэг + текст (жагсаалтын мөрөнд).
 */
export function CategoryChip({
  category,
  plain,
  suffix,
  className,
}: {
  category: CategoryRef
  plain?: boolean
  suffix?: React.ReactNode
  className?: string
}) {
  return (
    <span
      className={cx(styles.chip, plain && styles.plain, className)}
      style={categoryStyle(category)}
    >
      <span className={styles.dot} aria-hidden="true" />
      {category.name}
      {suffix}
    </span>
  )
}
