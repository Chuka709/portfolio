/**
 * «Брэнд ба SEO»-ийн өнгө. Админ цайвар горимын үндсэн өнгийг сольж болно; tokens.css нь
 * `light-dark(var(--brand-x, анхдагч), бараан)` хэлбэрээр уншина. Бараан горимын фокус, алдааны
 * өнгийг энд тодролыг хангаж автоматаар гаргана. Хадгалахаас өмнө бүх хосын тодролыг шалгана.
 */
import { contrastRatio, DARK, lightenTo } from './contrast'

export const BRAND_COLORS = [
  { key: 'bg', label: 'Дэвсгэр', token: '--bg', fallback: '#f3f0e8' },
  { key: 'surface', label: 'Гадаргуу', token: '--surface', fallback: '#e9e4d8' },
  { key: 'card', label: 'Карт', token: '--card', fallback: '#fbfaf6' },
  { key: 'ink', label: 'Текст', token: '--ink', fallback: '#15171a' },
  { key: 'muted', label: 'Туслах текст', token: '--muted', fallback: '#4a4e55' },
  { key: 'focus', label: 'Үндсэн (фокус, холбоос)', token: '--focus', fallback: '#2348e8' },
  { key: 'danger', label: 'Алдаа', token: '--danger', fallback: '#b0301c' },
] as const

export type BrandKey = (typeof BRAND_COLORS)[number]['key']
export type BrandColors = Partial<Record<BrandKey, string | null>>

const HEX = /^#[0-9a-f]{6}$/i
const valid = (v: unknown): v is string => typeof v === 'string' && HEX.test(v)

/** [өмнөх, дэвсгэр, доод хязгаар] — tests/unit/design-tokens-ийн цайвар хосуудтай ижил. */
export const BRAND_PAIRS: [BrandKey, BrandKey, number][] = [
  ['ink', 'bg', 4.5],
  ['ink', 'surface', 4.5],
  ['ink', 'card', 4.5],
  ['muted', 'bg', 4.5],
  ['muted', 'surface', 4.5],
  ['muted', 'card', 4.5],
  ['danger', 'bg', 4.5],
  ['danger', 'card', 4.5],
  ['focus', 'bg', 3],
  ['focus', 'card', 3],
]

export function effectiveBrand(colors: BrandColors | null | undefined): Record<BrandKey, string> {
  const out = {} as Record<BrandKey, string>
  for (const c of BRAND_COLORS) {
    const v = colors?.[c.key]
    out[c.key] = valid(v) ? v.toLowerCase() : c.fallback
  }
  return out
}

/** Тодрол хүрэхгүй хос бүрийг монгол тайлбартай буцаана (хоосон бол хадгалж болно). */
export function brandContrastErrors(colors: BrandColors | null | undefined) {
  const e = effectiveBrand(colors)
  const label = (k: BrandKey) => BRAND_COLORS.find((c) => c.key === k)!.label
  const errors: { key: BrandKey; message: string }[] = []
  for (const [fg, bg, min] of BRAND_PAIRS) {
    const ratio = contrastRatio(e[fg], e[bg])
    if (ratio < min) {
      errors.push({
        key: fg,
        message: `${label(fg)} «${label(bg)}» дээр ${ratio.toFixed(2)}:1 (≥ ${min}:1 байх ёстой).`,
      })
    }
  }
  return errors
}

/**
 * <head>-д тавих CSS. Зөвхөн #RRGGBB утга орно (бусдыг алгасна) тул CSS injection боломжгүй.
 * Өөрчлөгдөөгүй бол хоосон мөр (нэмэлт байт 0).
 */
export function brandCss(colors: BrandColors | null | undefined): string {
  const vars: string[] = []
  for (const c of BRAND_COLORS) {
    const v = colors?.[c.key]
    if (!valid(v) || v.toLowerCase() === c.fallback) continue
    const hex = v.toLowerCase()
    vars.push(`--brand-${c.key}:${hex}`)
    if (c.key === 'focus') vars.push(`--brand-focus-dark:${lightenTo(hex, DARK.bg, 3)}`)
    if (c.key === 'danger') vars.push(`--brand-danger-dark:${lightenTo(hex, DARK.bg, 4.5)}`)
  }
  return vars.length ? `:root{${vars.join(';')}}` : ''
}
