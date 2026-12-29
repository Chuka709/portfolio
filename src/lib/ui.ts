/**
 * UI-ийн аюулгүй туслах функцууд. CMS-ээс ирсэн утгыг HTML атрибут, inline style-д
 * шууд тавихаас өмнө энд шалгана (админ эвдэрсэн эсвэл буруу утга оруулсан ч XSS, CSS injection гарахгүй).
 */
import type { CSSProperties } from 'react'

import { darkCategory } from './contrast'

const HEX_RE = /^#[0-9a-f]{6}$/i

/** Зөвхөн #RRGGBB өнгө зөвшөөрнө, бусад үед undefined. */
export function safeHex(value: unknown): string | undefined {
  return typeof value === 'string' && HEX_RE.test(value) ? value : undefined
}

export type CategoryColors = {
  color?: string | null
  background?: string | null
  textColor?: string | null
}

/**
 * Ангиллын өнгийг CSS хувьсагчаар (--cat, --cat-bg, --cat-text), цайвар/бараан хоёр горимд:
 * CMS-ийн өнгө цайвар горимд, бараан хувилбарыг darkCategory() тодролыг хангаж гаргана.
 * Буруу утгыг алгасна (токены анхдагч өнгө үлдэнэ).
 */
export function categoryStyle(c: CategoryColors | null | undefined): CSSProperties {
  const style: Record<string, string> = {}
  const color = safeHex(c?.color)
  if (!color) return style as CSSProperties
  const bg = safeHex(c?.background)
  const text = safeHex(c?.textColor) ?? color
  const dark = darkCategory(color)
  style['--cat'] = `light-dark(${color}, ${dark.color})`
  style['--cat-text'] = `light-dark(${text}, ${dark.text})`
  if (bg) style['--cat-bg'] = `light-dark(${bg}, ${dark.background})`
  return style as CSSProperties
}

/**
 * Холбоосыг шалгана: дотоод зам (/...), #anchor, https://, mailto: л зөвшөөрнө.
 * javascript:, data:, protocol-relative (//) зэргийг хаана.
 */
export function safeHref(href: string | null | undefined): string | undefined {
  if (!href) return undefined
  const h = href.trim()
  if (h.startsWith('/') && !h.startsWith('//') && !h.startsWith('/\\')) return h
  if (h.startsWith('#')) return h
  if (/^https:\/\/[^\s]+$/i.test(h)) return h
  if (/^mailto:[^\s]+$/i.test(h)) return h
  return undefined
}

export function isExternal(href: string): boolean {
  return /^https:\/\//i.test(href) || /^mailto:/i.test(href)
}

/** view-transition-name зэрэгт аюулгүй CSS identifier (slug-аас). */
export function cssIdent(prefix: string, raw: string | number): string {
  const s = String(raw)
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '-')
    .slice(0, 64)
  return `${prefix}-${s || 'x'}`
}

/**
 * Payload-ийн media URL нь serverURL-тэй бүтэн хаяг (http(s)://домэйн/api/media/file/...) байдаг.
 * next/image зөвхөн дотоод замыг (next.config localPatterns) зөвшөөрдөг тул бүтэн хаягийг
 * зам болгоно; эс бөгөөс оновчлогч 400 буцааж зураг харагдахгүй (5-р шатны хөтчийн шалгалт).
 */
export function mediaSrc(src: string): string {
  const m = /^https?:\/\/[^/?#]+(\/api\/media\/file\/[^?#]*)(\?[^#]*)?$/i.exec(src)
  return m ? m[1] + (m[2] ?? '') : src
}

export { cx } from './cx'
