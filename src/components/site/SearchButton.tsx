'use client'

import React, { useCallback, useEffect, useRef, useState } from 'react'

import type { Locale } from '@/lib/pagePaths'

import type { SearchDialog as Dialog, SearchLabels } from './SearchDialog'

/**
 * Header-ийн хайх товч ба Ctrl/⌘+K, «/» товчлол. Хайлтын цонх, индекс хоёулаа хэрэглэгч нээх үед
 * л ачаалагдана (хулганаа авчрах, фокуслахад урьдчилан): нийтийн хуудасны анхны JS-д бараг нэмэгдэхгүй.
 */
let loader: Promise<typeof Dialog> | undefined
const load = () => {
  loader ??= import('./SearchDialog').then(
    (m) => m.SearchDialog,
    (e: unknown) => {
      loader = undefined
      throw e
    },
  )
  return loader
}
const preload = () => void load().catch(() => {})

/** Утасны цэсний «Хайх» мөр header-ийн нэг хайлтыг нээнэ (давхар цонх, давхар товчлол үүсэхгүй). */
const OPEN_EVENT = 'site-search-open'

export function SearchOpen({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <button
      type="button"
      className={className}
      aria-haspopup="dialog"
      onClick={() => document.dispatchEvent(new Event(OPEN_EVENT))}
      onPointerEnter={preload}
      onFocus={preload}
    >
      {children}
    </button>
  )
}

const typing = (el: EventTarget | null) =>
  el instanceof HTMLElement &&
  (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))

export function SearchButton({
  locale,
  labels,
  className,
  children,
}: {
  locale: Locale
  labels: SearchLabels
  className?: string
  children?: React.ReactNode
}) {
  const [Comp, setComp] = useState<typeof Dialog | null>(null)
  const [open, setOpen] = useState(false)
  const button = useRef<HTMLButtonElement>(null)

  const show = useCallback(() => {
    load().then(
      (c) => {
        setComp(() => c)
        setOpen(true)
      },
      () => {},
    )
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = (e.ctrlKey || e.metaKey) && !e.altKey && (e.code === 'KeyK' || e.key === 'k')
      if (k || (e.key === '/' && !e.ctrlKey && !e.metaKey && !typing(e.target))) {
        e.preventDefault()
        show()
      }
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener(OPEN_EVENT, show)
    // Товчлол ажиллахад бэлэн (hydration дууссан): хөтчийн тест үүнийг хүлээнэ.
    button.current?.setAttribute('data-ready', '')
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener(OPEN_EVENT, show)
    }
  }, [show])

  return (
    <>
      <button
        ref={button}
        type="button"
        className={className}
        aria-label={labels.open}
        title={`${labels.open} (${labels.shortcut})`}
        aria-keyshortcuts="Control+K Meta+K /"
        aria-haspopup="dialog"
        onClick={show}
        onPointerEnter={preload}
        onFocus={preload}
      >
        {children}
      </button>
      {open && Comp && <Comp locale={locale} labels={labels} onClose={() => setOpen(false)} />}
    </>
  )
}
