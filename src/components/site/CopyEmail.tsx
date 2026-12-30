'use client'

import React, { useState } from 'react'

/** Имэйл хаягийг хуулах товч. Clipboard хаалттай бол mailto руу шилжинэ. */
export function CopyEmail({
  email,
  labels,
  className,
}: {
  email: string
  /** Footer.module.css-ийн нэрийг серверээс (бүх нэр клиент JS-д орохгүй). */
  className?: string
  labels: { copy: string; copied: string }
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
    <button type="button" className={className} onClick={copy}>
      <span aria-live="polite">{copied ? labels.copied : labels.copy}</span>
    </button>
  )
}
