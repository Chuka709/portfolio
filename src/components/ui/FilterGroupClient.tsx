'use client'

import React, { useEffect, useSyncExternalStore } from 'react'

import styles from './FilterGroup.module.css'

/** Сервер бэлдсэн сонголт: өнгөний тооцоо (categoryStyle), текстийн анхдагч утга клиент JS-д орохгүй. */
export type ClientFilterOption = {
  slug: string
  name: string
  count: number
  style: React.CSSProperties
}

export type FilterGroupClientProps = {
  /** Шүүх элементүүдийг агуулсан контейнерийн id; дотор нь [data-cat] бүхий элементүүд. */
  targetId: string
  options: ClientFilterOption[]
  label: string
  allLabel: string
  noun: string
  /** Төлөвийн мөр: {n} ба {noun}-ийг орлуулна. */
  shownTemplate: string
}

const ALL = 'all'
const URL_EVENT = 'filter:url'

/** TS 5.7-ийн lib-д `types`-тэй хувилбар хараахан алга. */
type DocWithTypedVT = Omit<Document, 'startViewTransition'> & {
  startViewTransition?: (arg: (() => void) | { update: () => void; types: string[] }) => unknown
}

function subscribeUrl(onChange: () => void) {
  window.addEventListener('popstate', onChange)
  window.addEventListener(URL_EVENT, onChange)
  return () => {
    window.removeEventListener('popstate', onChange)
    window.removeEventListener(URL_EVENT, onChange)
  }
}
const urlSnapshot = () => new URLSearchParams(window.location.search).get('cat') ?? ALL
const serverSnapshot = () => ALL

/** [data-cat] элементүүдийг сонголтоор нууна. */
function apply(targetId: string, v: string) {
  document
    .getElementById(targetId)
    ?.querySelectorAll<HTMLElement>('[data-cat]')
    .forEach((el) => {
      el.hidden = v !== ALL && el.dataset.cat !== v
    })
}

/**
 * Ангиллаар шүүх товчнууд (aria-pressed), URL-ийн ?cat=-тэй холбоотой (хуваалцах боломжтой).
 * Сервер бүх элементийг HTML-ээр өгнө, JS зөвхөн `hidden` тавина — JS ачаалагдаагүй ч бүх
 * төсөл харагдана. Боломжтой үед view transition. Шууд биш, `FilterGroup` (сервер)-ээр хэрэглэнэ.
 */
export function FilterGroupClient({
  targetId,
  options,
  label,
  allLabel,
  noun,
  shownTemplate,
}: FilterGroupClientProps) {
  const raw = useSyncExternalStore(subscribeUrl, urlSnapshot, serverSnapshot)
  const total = options.reduce((n, o) => n + o.count, 0)
  const isKnown = (v: string) => v === ALL || options.some((o) => o.slug === v)
  const value = isKnown(raw) ? raw : ALL

  // DOM-ийг (гадаад систем) сонголттой тааруулна: эхний ачаалалд URL-ийн ?cat= ч орно.
  useEffect(() => apply(targetId, value), [targetId, value])

  const pick = (v: string) => {
    if (!isKnown(v) || v === value) return
    const update = () => {
      apply(targetId, v) // view transition шинэ төлөвийг шууд авахын тулд DOM-ийг синхрон өөрчилнө
      const url = new URL(window.location.href)
      if (v === ALL) url.searchParams.delete('cat')
      else url.searchParams.set('cat', v)
      window.history.replaceState(window.history.state, '', url)
      window.dispatchEvent(new Event(URL_EVENT))
    }
    const doc = document as DocWithTypedVT
    const reduce =
      document.documentElement.dataset.motion === 'reduce' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (typeof doc.startViewTransition !== 'function' || reduce) return update()
    try {
      doc.startViewTransition({ update, types: ['filter'] })
    } catch {
      doc.startViewTransition(update)
    }
  }

  const shown = value === ALL ? total : (options.find((o) => o.slug === value)?.count ?? 0)
  const button = (slug: string, name: string, count: number, style?: React.CSSProperties) => (
    <button
      key={slug}
      type="button"
      className={styles.option}
      aria-pressed={value === slug}
      onClick={() => pick(slug)}
      style={style}
    >
      <span className={styles.dot} aria-hidden="true" />
      {name}
      <span className={styles.count}>{count}</span>
    </button>
  )

  return (
    <>
      <p className={styles.status} role="status" aria-live="polite">
        {shownTemplate.replace('{n}', String(shown)).replace('{noun}', noun)}
      </p>
      <div className={styles.bar} role="group" aria-label={label} aria-controls={targetId}>
        {button(ALL, allLabel, total)}
        {options.map((o) => button(o.slug, o.name, o.count, o.style))}
      </div>
    </>
  )
}
