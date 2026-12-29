'use client'

import { usePathname } from 'next/navigation'
import React from 'react'

/**
 * Нөгөө хэлний ижил хуудас руу: '/work' ↔ '/en/work'. Орчуулаагүй бол тэр хэлний 404 нь
 * буцах холбоостой. Угтварыг зөвхөн замын эхэнд солино (query, hash-гүй).
 */
export function LangSwitch({
  to,
  label,
  aria,
  className,
}: {
  to: 'mn' | 'en'
  label: string
  aria: string
  className?: string
}) {
  const pathname = usePathname() ?? '/'
  const href =
    to === 'en'
      ? pathname === '/'
        ? '/en'
        : `/en${pathname}`
      : pathname.replace(/^\/en(?=\/|$)/, '') || '/'
  return (
    <a href={href} className={className} lang={to} hrefLang={to} aria-label={aria}>
      {label}
    </a>
  )
}
