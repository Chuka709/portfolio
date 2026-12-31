'use client'

import React, { useEffect, useId, useMemo, useRef, useState } from 'react'

import type { Locale } from '@/lib/pagePaths'
import { parseIndex, prepare, search, type SearchItem, type SearchKind } from '@/lib/search'

import styles from './SearchDialog.module.css'

export type SearchLabels = {
  open: string
  shortcut: string
  title: string
  placeholder: string
  close: string
  loading: string
  error: string
  empty: string
  /** «{n}»-ийг тоогоор солино. */
  count: string
  suggest: string
  groups: Record<SearchKind, string>
  hint: string
}

/** Индексийг нэг удаа татна (хуудас шилжих хүртэл санах ойд). Алдаа гарвал дараагийн нээлтэд дахин. */
const cache = new Map<string, Promise<SearchItem[]>>()
function loadIndex(locale: Locale): Promise<SearchItem[]> {
  let p = cache.get(locale)
  if (!p) {
    p = fetch(`/search-index/${locale}`, { credentials: 'same-origin' })
      .then((r) => {
        if (!r.ok) throw new Error(String(r.status))
        return r.json() as Promise<unknown>
      })
      .then(parseIndex)
    p.catch(() => cache.delete(locale))
    cache.set(locale, p)
  }
  return p
}

/**
 * Хайлтын цонх (native <dialog>: фокус цонхонд хоригдоно, Esc хаана, хаахад фокус товч руу буцна).
 * Combobox хэв маяг: бичих талбар + илэрцийн жагсаалт, ↑ ↓ сонгох, Enter нээх.
 */
export function SearchDialog({
  locale,
  labels,
  onClose,
}: {
  locale: Locale
  labels: SearchLabels
  onClose: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const [items, setItems] = useState<SearchItem[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const id = useId()

  useEffect(() => {
    const d = ref.current
    if (d && !d.open) d.showModal()
    input.current?.focus()
    let alive = true
    loadIndex(locale).then(
      (i) => alive && setItems(i),
      () => alive && setFailed(true),
    )
    return () => {
      alive = false
    }
  }, [locale])

  const prepared = useMemo(() => (items ? prepare(items) : []), [items])
  const typed = query.trim().length > 0
  const results = useMemo(() => {
    if (!items) return []
    if (typed) return search(prepared, query)
    // Хоосон үед: эхний төслүүд ба үндсэн хэсгүүд.
    return [...items.filter((i) => i.k === 'p').slice(0, 4), ...items.filter((i) => i.k === 'g').slice(0, 3)]
  }, [items, prepared, query, typed])

  useEffect(() => {
    document.getElementById(`${id}-${active}`)?.scrollIntoView({ block: 'nearest' })
  }, [active, id])

  const close = () => ref.current?.close()
  const go = (item?: SearchItem) => {
    if (item) window.location.assign(item.h)
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const n = results.length
    if (e.key === 'ArrowDown' && n) {
      e.preventDefault()
      setActive((a) => (a + 1) % n)
    } else if (e.key === 'ArrowUp' && n) {
      e.preventDefault()
      setActive((a) => (a - 1 + n) % n)
    } else if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
      e.preventDefault()
      go(results[active])
    }
  }

  const status = failed
    ? labels.error
    : !items
      ? labels.loading
      : typed
        ? results.length
          ? labels.count.replace('{n}', String(results.length))
          : labels.empty
        : labels.suggest

  return (
     
    <dialog
      ref={ref}
      className={styles.dialog}
      aria-labelledby={`${id}-t`}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div className={styles.panel}>
        <h2 id={`${id}-t`} className="sr-only">
          {labels.title}
        </h2>
        <div className={styles.field}>
          <svg
            className={styles.icon}
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
            focusable="false"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            ref={input}
            className={styles.input}
            // type="text": Chrome-д «search» талбарт Esc эхлээд текстийг цэвэрлэж, цонхыг хаадаггүй.
            type="text"
            inputMode="search"
            role="combobox"
            aria-label={labels.title}
            aria-expanded={results.length > 0}
            aria-controls={`${id}-l`}
            aria-autocomplete="list"
            aria-activedescendant={results[active] ? `${id}-${active}` : undefined}
            placeholder={labels.placeholder}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            enterKeyHint="search"
            maxLength={80}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setActive(0)
            }}
            onKeyDown={onKeyDown}
          />
          <button type="button" className={styles.close} onClick={close} aria-label={labels.close}>
            Esc
          </button>
        </div>
        <p className={styles.status} role="status">
          {status}
        </p>
        <ul id={`${id}-l`} role="listbox" aria-label={labels.title} className={styles.list}>
          {results.map((r, i) => (
            <li
              key={r.h}
              id={`${id}-${i}`}
              role="option"
              aria-selected={i === active}
              className={styles.option}
            >
              <a href={r.h} tabIndex={-1} className={styles.link} onMouseMove={() => setActive(i)}>
                <span className={styles.kind}>{labels.groups[r.k]}</span>
                <span className={styles.text}>
                  <span className={styles.title}>{r.t}</span>
                  {r.d && <span className={styles.desc}>{r.d}</span>}
                </span>
              </a>
            </li>
          ))}
        </ul>
        <p className={styles.hint} aria-hidden="true">
          {labels.hint}
        </p>
      </div>
    </dialog>
  )
}
