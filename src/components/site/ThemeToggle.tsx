'use client'

import React, { useSyncExternalStore } from 'react'

import styles from './Header.module.css'
import { getEffectiveTheme, setThemePref, subscribeTheme } from './theme'

/** Header-ийн товч: цайвар ↔ бараан. Системийн горимд буцахыг footer-ийн тохиргооноос. */
export function ThemeToggle({
  labels = { toDark: 'Бараан горим руу шилжих', toLight: 'Цайвар горим руу шилжих' },
}: {
  labels?: { toDark: string; toLight: string }
}) {
  // Сервер горимыг мэдэхгүй тул 'light'; hydration-ы дараа жинхэнэ утга.
  const theme = useSyncExternalStore(subscribeTheme, getEffectiveTheme, () => 'light' as const)
  const next = theme === 'dark' ? 'light' : 'dark'
  return (
    <button
      type="button"
      className={styles.themeButton}
      onClick={() => setThemePref(next)}
      aria-label={next === 'dark' ? labels.toDark : labels.toLight}
    >
      {/* Хоёр дүрсийг CSS горимоор харуулна: hydration-оос өмнө ч зөв дүрс */}
      <svg
        className={styles.iconMoon}
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
      </svg>
      <svg
        className={styles.iconSun}
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        aria-hidden="true"
        focusable="false"
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
    </button>
  )
}
