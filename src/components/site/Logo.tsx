import React from 'react'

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
      <path d="M8 23.5v-7l4.3-6 3.7 5 3.7-5 4.3 6v7" className={styles.markLine} />
      <circle cx="24.6" cy="7.6" r="2.5" className={styles.markSun} />
    </svg>
  )
}
