import React from 'react'

import { MARK_RIDGE, MARK_SUN } from '@/lib/logoMark'

import styles from './Header.module.css'

/** Тэмдэг «Нурууны м»: «м» үсэг хоёр оргилтой уул болж, дээр нь нар. Өнгө нь токеноос. */
export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      aria-hidden="true"
      focusable="false"
      className={styles.mark}
    >
      <rect width="32" height="32" rx="9" className={styles.markBg} />
      <path d={MARK_RIDGE} className={styles.markLine} />
      <circle {...MARK_SUN} className={styles.markSun} />
    </svg>
  )
}
