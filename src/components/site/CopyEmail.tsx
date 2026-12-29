'use client'

import React, { useState } from 'react'

import styles from './Footer.module.css'

/** Имэйл хаягийг хуулах товч. Clipboard хаалттай бол mailto руу шилжинэ. */
export function CopyEmail({
  email,
  labels = { copy: 'Имэйл хуулах', copied: 'Хуулсан' },
}: {
  email: string
  labels?: { copy: string; copied: string }
}) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2500)
    } catch {
      window.location.href = `mailto:${email}`
    }
  }

  return (
    <button type="button" className={styles.copy} onClick={copy}>
      <span aria-live="polite">{copied ? labels.copied : labels.copy}</span>
    </button>
  )
}
