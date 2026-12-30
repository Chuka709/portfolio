'use client'

import React, { useSyncExternalStore } from 'react'

import { getEffectiveTheme, setThemePref, subscribeTheme } from './theme'

/**
 * Header-ийн товч: цайвар ↔ бараан. Системийн горимд буцахыг footer-ийн тохиргооноос.
 * Дүрс ба className-ийг сервер өгнө (CSS модулийн бүх нэр, SVG клиент JS-д орохгүй).
 */
export function ThemeToggle({
  labels,
  className,
  children,
}: {
  labels: { toDark: string; toLight: string }
  className?: string
  /** Хоёр дүрс; CSS горимоор харуулна, hydration-оос өмнө ч зөв дүрс. */
  children?: React.ReactNode
}) {
  // Сервер горимыг мэдэхгүй тул 'light'; hydration-ы дараа жинхэнэ утга.
  const theme = useSyncExternalStore(subscribeTheme, getEffectiveTheme, () => 'light' as const)
  const next = theme === 'dark' ? 'light' : 'dark'
  return (
    <button
      type="button"
      className={className}
      onClick={() => setThemePref(next)}
      aria-label={next === 'dark' ? labels.toDark : labels.toLight}
    >
      {children}
    </button>
  )
}
