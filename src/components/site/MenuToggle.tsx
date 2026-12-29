'use client'

import React, { useEffect, useRef, useState } from 'react'

import { Icon } from '@/components/ui/Icon'

import styles from './Header.module.css'

/**
 * Утас, tablet-ийн цэс. Цэсний агуулгыг сервер render хийнэ (children); энд зөвхөн
 * нээх/хаах төлөв. Escape эсвэл холбоос дарахад хаагдаж, фокус товч руу буцна.
 */
export function MenuToggle({
  children,
  label = 'Үндсэн цэс',
  openLabel = 'Цэс нээх',
  closeLabel = 'Цэс хаах',
}: {
  children: React.ReactNode
  label?: string
  openLabel?: string
  closeLabel?: string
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
        className={styles.menuButton}
        aria-expanded={open}
        aria-controls="site-menu"
        aria-label={open ? closeLabel : openLabel}
        onClick={() => setOpen((v) => !v)}
      >
        <Icon name={open ? 'close' : 'menu'} />
      </button>
      <nav
        id="site-menu"
        className={styles.panel}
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
