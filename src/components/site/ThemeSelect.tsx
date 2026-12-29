'use client'

import React, { useSyncExternalStore } from 'react'

import styles from './Footer.module.css'
import { getThemePref, setThemePref, subscribeTheme, type ThemePref } from './theme'

type Labels = { legend: string; system: string; light: string; dark: string }
const MN: Labels = { legend: 'Өнгөний горим', system: 'Систем', light: 'Цайвар', dark: 'Бараан' }

/** Footer-ийн «Өнгөний горим»: Систем (анхдагч) / Цайвар / Бараан. */
export function ThemeSelect({ labels = MN }: { labels?: Labels }) {
  const pref = useSyncExternalStore(subscribeTheme, getThemePref, () => 'system' as const)
  const options: { value: ThemePref; label: string }[] = [
    { value: 'system', label: labels.system },
    { value: 'light', label: labels.light },
    { value: 'dark', label: labels.dark },
  ]
  return (
    <fieldset className={styles.segment}>
      <legend className="sr-only">{labels.legend}</legend>
      {options.map((o) => (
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
