'use client'

import React, { useSyncExternalStore } from 'react'

import styles from './Footer.module.css'

const KEY = 'motion'
const QUERY = '(prefers-reduced-motion: reduce)'
const USER = 1
const SYSTEM = 2

function subscribe(onChange: () => void) {
  const mq = window.matchMedia(QUERY)
  const mo = new MutationObserver(onChange)
  mq.addEventListener('change', onChange)
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-motion'] })
  return () => {
    mq.removeEventListener('change', onChange)
    mo.disconnect()
  }
}
const getSnapshot = () =>
  (document.documentElement.dataset.motion === 'reduce' ? USER : 0) |
  (window.matchMedia(QUERY).matches ? SYSTEM : 0)
const getServerSnapshot = () => 0

/**
 * «Хөдөлгөөнийг багасгах» сонголт. html[data-motion=reduce] тавьж localStorage-д хадгална
 * (layout-ийн inline скрипт дараагийн ачаалалд эхний зурагдалтаас өмнө сэргээнэ).
 * Системийн prefers-reduced-motion асаалттай бол аль хэдийн багассан тул идэвхгүй.
 */
export function MotionToggle({
  labels = {
    label: 'Хөдөлгөөнийг багасгах',
    system: '(төхөөрөмжийн тохиргоогоор аль хэдийн асаалттай)',
  },
}: {
  labels?: { label: string; system: string }
}) {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
  const system = (state & SYSTEM) !== 0
  const reduced = (state & USER) !== 0

  const toggle = (on: boolean) => {
    const html = document.documentElement
    if (on) html.dataset.motion = 'reduce'
    else delete html.dataset.motion
    try {
      localStorage.setItem(KEY, on ? 'reduce' : 'full')
    } catch {
      // Хувийн горимд localStorage хаалттай байж болно; энэ удаадаа л үйлчилнэ.
    }
  }

  return (
    <label className={styles.toggle}>
      <input
        type="checkbox"
        checked={reduced || system}
        disabled={system}
        onChange={(e) => toggle(e.target.checked)}
        aria-describedby={system ? 'motion-system-note' : undefined}
      />
      {labels.label}
      {system && (
        <span id="motion-system-note" className="sr-only">
          {labels.system}
        </span>
      )}
    </label>
  )
}
