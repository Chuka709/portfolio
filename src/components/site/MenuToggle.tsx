'use client'

import React, { useEffect, useRef, useState } from 'react'

/**
 * Утас, tablet-ийн цэс. Цэсний агуулга ба дүрсүүдийг сервер render хийнэ (children, icons);
 * энд зөвхөн нээх/хаах төлөв. Escape эсвэл холбоос дарахад хаагдаж, фокус товч руу буцна.
 */
export function MenuToggle({
  children,
  label,
  openLabel,
  closeLabel,
  icons,
  classNames,
}: {
  children: React.ReactNode
  /** Серверт render хийсэн дүрс: Icon-ий бүх замыг клиент JS-д оруулахгүй. */
  icons: { open: React.ReactNode; close: React.ReactNode }
  /** Header.module.css-ийн бүх нэрийг клиент JS-д оруулахгүйн тулд серверээс. */
  classNames: { button: string; panel: string }
  label: string
  openLabel: string
  closeLabel: string
}) {
  const [open, setOpen] = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        buttonRef.current?.focus()
      }
    }
    const mq = window.matchMedia('(min-width: 1120px)')
    const onWide = () => mq.matches && setOpen(false)
    document.addEventListener('keydown', onKey)
    mq.addEventListener('change', onWide)
    return () => {
      document.removeEventListener('keydown', onKey)
      mq.removeEventListener('change', onWide)
    }
  }, [open])

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className={classNames.button}
        aria-expanded={open}
        aria-controls="site-menu"
        aria-label={open ? closeLabel : openLabel}
        onClick={() => setOpen((v) => !v)}
      >
        {open ? icons.close : icons.open}
      </button>
      <nav
        id="site-menu"
        className={classNames.panel}
        aria-label={label}
        hidden={!open}
        onClick={(e) => {
          if ((e.target as HTMLElement).closest('a')) setOpen(false)
        }}
      >
        {children}
      </nav>
    </>
  )
}
