'use client'

import React, { useSyncExternalStore } from 'react'

import styles from './Footer.module.css'
import { getThemePref, setThemePref, subscribeTheme, type ThemePref } from './theme'

const OPTIONS: { value: ThemePref; label: string }[] = [
  { value: 'system', label: 'Систем' },
  { value: 'light', label: 'Цайвар' },
  { value: 'dark', label: 'Бараан' },
]

/** Footer-ийн «Өнгөний горим»: Систем (анхдагч) / Цайвар / Бараан. */
export function ThemeSelect() {
  const pref = useSyncExternalStore(subscribeTheme, getThemePref, () => 'system' as const)
  return (
    <fieldset className={styles.segment}>
      <legend className="sr-only">Өнгөний горим</legend>
      {OPTIONS.map((o) => (
        <label key={o.value} className={styles.segmentOption}>
          <input
            type="radio"
            name="theme"
            value={o.value}
            checked={pref === o.value}
            onChange={() => setThemePref(o.value)}
          />
          {o.label}
        </label>
      ))}
    </fieldset>
  )
}
