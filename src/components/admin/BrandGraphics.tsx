import React from 'react'

import { MARK_RIDGE, MARK_SUN } from '@/lib/logoMark'

/**
 * Админы лого ба цэсний тэмдэг: сайтын «Нурууны м» (src/components/site/Logo.tsx).
 * Өнгө нь custom.scss-ээр токеноос, тул цайвар/бараан горимд сайттай ижил.
 * Сервер компонент: админд нэмэлт JS, DB хүсэлт нэмэхгүй.
 */
function Mark({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false" className={className}>
      <rect width="32" height="32" rx="9" className="pf-mark__bg" />
      <path d={MARK_RIDGE} className="pf-mark__line" />
      <circle {...MARK_SUN} className="pf-mark__sun" />
    </svg>
  )
}

/** Цэс, хуудасны толгой дахь жижиг тэмдэг (Payload-ийн Icon-ийн оронд). */
export function AdminIcon() {
  return <Mark className="graphic-icon pf-mark" />
}

/** Нэвтрэх хуудасны лого (Payload-ийн Logo-ийн оронд). */
export function AdminLogo() {
  return (
    <span className="pf-logo">
      <Mark className="pf-mark pf-logo__mark" />
      <span className="pf-logo__name">Чука</span>
    </span>
  )
}
