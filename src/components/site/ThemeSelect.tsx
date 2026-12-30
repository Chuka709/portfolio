'use client'

import React, { useSyncExternalStore } from 'react'

import { getThemePref, setThemePref, subscribeTheme, type ThemePref } from './theme'

type Labels = { legend: string; system: string; light: string; dark: string }

/** Footer-ийн «Өнгөний горим»: Систем (анхдагч) / Цайвар / Бараан. */
export function ThemeSelect({
  labels,
  classNames,
}: {
  labels: Labels
  /** Footer.module.css-ийн нэрийг серверээс (бүх нэр клиент JS-д орохгүй). */
  classNames?: { group: string; option: string }
}) {
  const pref = useSyncExternalStore(subscribeTheme, getThemePref, () => 'system' as const)
  const options: { value: ThemePref; label: string }[] = [
    { value: 'system', label: labels.system },
    { value: 'light', label: labels.light },
    { value: 'dark', label: labels.dark },
  ]
  return (
    <fieldset className={classNames?.group}>
      <legend className="sr-only">{labels.legend}</legend>
      {options.map((o) => (
        <label key={o.value} className={classNames?.option}>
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
