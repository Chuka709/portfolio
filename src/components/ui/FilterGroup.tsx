'use client'

import React, { useCallback, useEffect, useState, useSyncExternalStore } from 'react'

import { categoryStyle } from '@/lib/ui'

import styles from './FilterGroup.module.css'
import type { CategoryRef } from './types'

export type FilterOption = { category: CategoryRef; count: number }

type Props = {
  /** Шүүх элементүүдийг агуулсан контейнерийн id; дотор нь [data-cat] бүхий элементүүд. */
  targetId: string
  options: FilterOption[]
  label?: string
  allLabel?: string
  /** «N төсөл харагдаж байна» гэх мэт. */
  noun?: string
  /** URL-ийн ?cat=-тэй холбох (хуваалцах боломжтой). */
  syncUrl?: boolean
  /** Төлөвийн мөр: {n} ба {noun}-ийг орлуулна. */
  shownTemplate?: string
}

const ALL = 'all'

/** TS 5.7-ийн lib-д `types`-тэй хувилбар хараахан алга. */
type DocWithTypedVT = Omit<Document, 'startViewTransition'> & {
  startViewTransition?: (arg: (() => void) | { update: () => void; types: string[] }) => unknown
}

const URL_EVENT = 'filter:url'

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

function reduceMotion(): boolean {
  return (
    document.documentElement.dataset.motion === 'reduce' ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

/**
 * Ангиллаар шүүх товчнууд (aria-pressed). Сервер бүх элементийг HTML-ээр өгнө, JS зөвхөн
 * `hidden` тавина — JS ачаалагдаагүй ч бүх төсөл харагдана. Боломжтой үед view transition.
 */
export function FilterGroup({
  targetId,
  options,
  label = 'Ангиллаар шүүх',
  allLabel = 'Бүгд',
  noun = 'төсөл',
  syncUrl = true,
  shownTemplate = '{n} {noun} харагдаж байна',
}: Props) {
  const [local, setLocal] = useState<string>(ALL)
  const fromUrl = useSyncExternalStore(subscribeUrl, urlSnapshot, serverSnapshot)
  const total = options.reduce((n, o) => n + o.count, 0)
  const isKnown = useCallback(
    (v: string | null): v is string => v === ALL || options.some((o) => o.category.slug === v),
    [options],
  )
  const raw = syncUrl ? fromUrl : local
  const value = isKnown(raw) ? raw : ALL

  const apply = useCallback(
    (v: string) => {
      const root = document.getElementById(targetId)
      if (!root) return
      root.querySelectorAll<HTMLElement>('[data-cat]').forEach((el) => {
        el.hidden = v !== ALL && el.dataset.cat !== v
      })
    },
    [targetId],
  )

  // DOM-ийг (гадаад систем) сонголттой тааруулна: эхний ачаалалд URL-ийн ?cat= ч орно.
  useEffect(() => apply(value), [apply, value])

  const pick = (v: string) => {
    if (!isKnown(v) || v === value) return
    const update = () => {
      apply(v) // view transition шинэ төлөвийг шууд авахын тулд DOM-ийг синхрон өөрчилнө
      if (syncUrl) {
        const url = new URL(window.location.href)
        if (v === ALL) url.searchParams.delete('cat')
        else url.searchParams.set('cat', v)
        window.history.replaceState(window.history.state, '', url)
        window.dispatchEvent(new Event(URL_EVENT))
      } else {
        setLocal(v)
      }
    }
    const doc = document as DocWithTypedVT
    if (typeof doc.startViewTransition === 'function' && !reduceMotion()) {
      try {
        doc.startViewTransition({ update, types: ['filter'] })
      } catch {
        doc.startViewTransition(update)
      }
    } else {
      update()
    }
  }

  const shown = value === ALL ? total : (options.find((o) => o.category.slug === value)?.count ?? 0)

  return (
    <>
      <p className={styles.status} role="status" aria-live="polite">
        {shownTemplate.replace('{n}', String(shown)).replace('{noun}', noun)}
      </p>
      <div className={styles.bar} role="group" aria-label={label} aria-controls={targetId}>
        <button
          type="button"
          className={styles.option}
          aria-pressed={value === ALL}
          onClick={() => pick(ALL)}
        >
          <span className={styles.dot} aria-hidden="true" />
          {allLabel}
          <span className={styles.count}>{total}</span>
        </button>
        {options.map(({ category, count }) => (
          <button
            key={category.slug}
            type="button"
            className={styles.option}
            aria-pressed={value === category.slug}
            onClick={() => pick(category.slug)}
            style={categoryStyle(category)}
          >
            <span className={styles.dot} aria-hidden="true" />
            {category.name}
            <span className={styles.count}>{count}</span>
          </button>
        ))}
      </div>
    </>
  )
}
