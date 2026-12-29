'use client'

import { usePathname } from 'next/navigation'
import React from 'react'

/** Одоогийн хуудас (эсвэл түүний дэд хуудас) бол aria-current="page". Гадны холбоос энгийн <a>. */
export function NavLink({
  href,
  className,
  children,
}: {
  href: string
  className?: string
  children: React.ReactNode
}) {
  const pathname = usePathname() ?? '/'
  if (/^https:\/\//i.test(href)) {
    return (
      <a href={href} className={className} rel="noopener noreferrer">
        {children}
      </a>
    )
  }
  const path = href.split('#')[0] || '/'
  const current =
    path === '/' ? pathname === '/' : pathname === path || pathname.startsWith(`${path}/`)
  return (
    <a href={href} className={className} aria-current={current ? 'page' : undefined}>
      {children}
    </a>
  )
}
