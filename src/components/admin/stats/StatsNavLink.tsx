'use client'

import { usePathname } from 'next/navigation'
import React from 'react'

/** Админы цэсэнд «Статистик» холбоос (Payload-ийн цэсний загвартай). */
export function StatsNavLink() {
  const active = usePathname()?.startsWith('/admin/stats')
  return (
    <a
      className="nav__link pf-stats-navlink"
      href="/admin/stats"
      aria-current={active ? 'page' : undefined}
      id="nav-pf-stats"
    >
      {active ? <div className="nav__link-indicator" /> : null}
      <span className="nav__link-label">Статистик</span>
    </a>
  )
}
