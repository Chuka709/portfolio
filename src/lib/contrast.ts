/** WCAG 2.x харьцангуй гэрэлтэлт, тодрол ба бараан горимын ангиллын өнгө (#RRGGBB). */

type RGB = [number, number, number]

function toRgb(hex: string): RGB {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as RGB
}

function toHex([r, g, b]: RGB): string {
  return `#${[r, g, b]
    .map((c) =>
      Math.round(Math.min(255, Math.max(0, c)))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`
}

export function luminance(hex: string): number {
  const [r, g, b] = toRgb(hex).map((v) => {
    const c = v / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function contrastRatio(a: string, b: string): number {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (l1 + 0.05) / (l2 + 0.05)
}

/** a-аас b руу t (0–1) хувиар холино (sRGB). */
export function mix(a: string, b: string, t: number): string {
  const x = toRgb(a)
  const y = toRgb(b)
  return toHex([0, 1, 2].map((i) => x[i] + (y[i] - x[i]) * t) as RGB)
}

/** Өнгийг цагаан руу аажмаар холиж, bg дээр min тодрол хүрэх хамгийн ойрын хувилбар. */
export function lightenTo(color: string, bg: string, min: number): string {
  for (let t = 0; t <= 1.0001; t += 0.02) {
    const c = mix(color, '#ffffff', t)
    if (contrastRatio(c, bg) >= min) return c
  }
  return '#ffffff'
}

/** Бараан горимын дэвсгэрүүд — tokens.css-ийн light-dark()-ын 2 дахь утгатай ижил (тест шалгана). */
export const DARK = { bg: '#111214', card: '#1d1f23' } as const

/**
 * CMS-ийн (цайвар горимд зориулсан) ангиллын өнгөөс бараан горимын хувилбарыг гаргана:
 * цэг ≥ 3.5:1, дэвсгэр = өнгө 18% + бараан карт, текст ≥ 5:1 (дэвсгэр, хуудас хоёулаа дээр).
 */
export function darkCategory(color: string): { color: string; background: string; text: string } {
  const dot = lightenTo(color, DARK.bg, 3.5)
  const background = mix(DARK.card, color, 0.18)
  let text = lightenTo(color, background, 5)
  if (contrastRatio(text, DARK.bg) < 5) text = lightenTo(text, DARK.bg, 5)
  return { color: dot, background, text }
}
