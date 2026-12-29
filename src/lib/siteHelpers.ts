/** Нийтийн хуудасны цэвэр туслах функцууд (сервер, тест хоёулаа). */
import { safeHref } from '@/lib/ui'

export type NavLinkItem = { label: string; href: string }

/**
 * CMS-ийн цэсний мөрүүдээс зөвхөн нэртэй, аюулгүй холбоостойг үлдээнэ (hook шалгасан ч render-т
 * дахин шүүнэ): дотоод зам эсвэл https. mailto, javascript:, // зэрэг орохгүй.
 */
export function cleanLinks(
  rows: { label?: string | null; href?: string | null }[] | null | undefined,
): NavLinkItem[] {
  return (rows ?? [])
    .map((r) => ({ label: (r.label ?? '').trim(), href: safeHref(r.href) ?? '' }))
    .filter((r) => r.label && (r.href.startsWith('/') || /^https:\/\//i.test(r.href)))
}

/** «2026.12 — одоо», «2025.03 — 2025.11» (UTC сараар). */
export function formatPeriod(start?: string | null, end?: string | null, now = 'одоо'): string {
  if (!start) return ''
  const ym = (v: string) => {
    const d = new Date(v)
    return `${d.getUTCFullYear()}.${String(d.getUTCMonth() + 1).padStart(2, '0')}`
  }
  return `${ym(start)} — ${end ? ym(end) : now}`
}

/** Lexical JSON-ийн текстээс унших хугацаа (мин, ≥1). Минутанд ~200 үг. */
export function readingMinutes(content: unknown): number {
  let words = 0
  const walk = (node: unknown) => {
    if (!node || typeof node !== 'object') return
    const n = node as { text?: unknown; children?: unknown; root?: unknown }
    if (typeof n.text === 'string') words += n.text.split(/\s+/).filter(Boolean).length
    if (Array.isArray(n.children)) n.children.forEach(walk)
    if (n.root) walk(n.root)
  }
  walk(content)
  return Math.max(1, Math.round(words / 200))
}
