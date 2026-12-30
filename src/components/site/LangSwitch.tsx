'use client'

import { usePathname } from 'next/navigation'
import React from 'react'

/**
 * Нөгөө хэлний ижил хуудас руу: '/work' ↔ '/en/work'. Орчуулаагүй төсөл, тэмдэглэл, хуудас бол
 * 404 биш тухайн хэсгийн жагсаалт руу (`available`). Угтварыг зөвхөн замын эхэнд солино (query, hash-гүй).
 */
export function LangSwitch({
  to,
  label,
  aria,
  className,
  available,
}: {
  to: 'mn' | 'en'
  /** Хоёр хэлээр нийтлэгдсэн замууд (угтваргүй). */
  available?: readonly string[]
  label: string
  aria: string
  className?: string
}) {
  const pathname = usePathname() ?? '/'
  const href = langTarget(pathname, to, available)
  return (
    <a href={href} className={className} lang={to} hrefLang={to} aria-label={aria}>
      {label}
    </a>
  )
}

/**
 * Хэл солих товчны хаяг. Нөгөө хэлээр орчуулаагүй дэлгэрэнгүй хуудас (төсөл, тэмдэглэл, CMS хуудас)
 * бол 404 биш тухайн хэсгийн жагсаалт руу (/work, /notes, нүүр). `available` нь хоёр хэлээр
 * нийтлэгдсэн замууд (угтваргүй, slug нь зөвхөн a-z0-9-); өгөөгүй бол ижил зам руу.
 * Нүүрний JS-ийн хязгаарт (140 KB) багтаахын тулд маш жижиг байлгана.
 */
export function langTarget(pathname: string, to: 'mn' | 'en', available?: readonly string[]) {
  let base = pathname.replace(/^\/en(?=\/|$)/, '') || '/'
  if (available && /^\/(?!(work|notes|contact)$)./.test(base) && !available.includes(base))
    base = base.startsWith('/work/') ? '/work' : base.startsWith('/notes/') ? '/notes' : '/'
  return to === 'en' ? (base === '/' ? '/en' : '/en' + base) : base
}
