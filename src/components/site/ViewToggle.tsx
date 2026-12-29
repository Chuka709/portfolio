'use client'

import React, { useEffect, useSyncExternalStore } from 'react'

import styles from './ViewToggle.module.css'

type View = 'cards' | 'list'

const KEY = 'work-view'
const EVENT = 'work-view'

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange)
  window.addEventListener('storage', onChange)
  return () => {
    window.removeEventListener(EVENT, onChange)
    window.removeEventListener('storage', onChange)
  }
}
const snapshot = (): View => {
  try {
    return localStorage.getItem(KEY) === 'list' ? 'list' : 'cards'
  } catch {
    return 'cards'
  }
}
const serverSnapshot = (): View => 'cards'

/**
 * «Карт / Жагсаалт» сонголт. Сервер хоёр харагдацыг HTML-ээр өгнө (жагсаалтыг CSS нуусан);
 * энд зөвхөн target-ийн data-mode-ийг солино. JS-гүй үед карт харагдана. Сонголт localStorage-д.
 */
export function ViewToggle({
  targetId,
  labels = { group: 'Харагдах байдал', cards: 'Карт', list: 'Жагсаалт' },
}: {
  targetId: string
  labels?: { group: string; cards: string; list: string }
}) {
  const view = useSyncExternalStore(subscribe, snapshot, serverSnapshot)

  // DOM (гадаад систем)-ийг сонголттой тааруулна.
  useEffect(() => {
    const target = document.getElementById(targetId)
    if (target) target.dataset.mode = view
  }, [view, targetId])

  const pick = (v: View) => {
    try {
      localStorage.setItem(KEY, v)
    } catch {}
    window.dispatchEvent(new Event(EVENT))
  }

  return (
    <div className={styles.toggle} role="group" aria-label={labels.group}>
      <button type="button" aria-pressed={view === 'cards'} onClick={() => pick('cards')}>
        {labels.cards}
      </button>
      <button type="button" aria-pressed={view === 'list'} onClick={() => pick('list')}>
        {labels.list}
      </button>
    </div>
  )
}
