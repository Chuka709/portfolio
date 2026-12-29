import React from 'react'

import styles from './Header.module.css'

/** Тэмдэг: дугуй дотор уулс, улаан нар. Өнгө нь токеноос. */
export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      aria-hidden="true"
      focusable="false"
      className={styles.mark}
    >
      <circle cx="18" cy="18" r="17" className={styles.markBg} />
      <path d="M7 21c4-6 8-8 11-8s6 2 11 6" className={styles.markLine} />
      <path d="M10 25c3-3 6-4 8-4s5 1 8 3" className={styles.markLine} />
      <circle cx="23" cy="11" r="2.6" className={styles.markSun} />
    </svg>
  )
}
