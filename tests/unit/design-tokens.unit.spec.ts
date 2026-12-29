import { readFileSync, readdirSync, statSync } from 'node:fs'
import path from 'node:path'

import { describe, expect, it } from 'vitest'

import { contrastRatio, DARK, darkCategory } from '@/lib/contrast'

const root = path.resolve(__dirname, '../..')
const tokensCss = readFileSync(path.join(root, 'src/styles/tokens.css'), 'utf8')

/** :root {...} блокийн эхнийх (анхдагч утгууд). */
function rootTokens(): Record<string, string> {
  const block = /:root\s*{([\s\S]*?)\n}/.exec(tokensCss)?.[1] ?? ''
  const out: Record<string, string> = {}
  for (const m of block.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) out[m[1]] = m[2].trim()
  return out
}
const tokens = rootTokens()

type Mode = 'light' | 'dark'

/** Токены утга (light-dark(a, b)-ийг горимоор задалж, var(--x)-ийг дагана). */
function hex(name: string, mode: Mode): string {
  let v = tokens[name]
  for (let i = 0; i < 5 && v?.startsWith('var('); i++) v = tokens[v.slice(4, -1).trim()]
  // Админы брэндийн өнгөний хувьсагч: var(--brand-x, #анхдагч) → анхдагч утгыг шалгана.
  v = v?.replace(/var\(--brand-[\w-]+,\s*(#[0-9a-f]{6})\)/gi, '$1')
  const ld = v && /^light-dark\(\s*(#[0-9a-f]{6})\s*,\s*(#[0-9a-f]{6})\s*\)$/i.exec(v)
  if (ld) v = mode === 'light' ? ld[1] : ld[2]
  if (!v || !/^#[0-9a-f]{6}$/i.test(v)) throw new Error(`${name} hex биш: ${v}`)
  return v
}

function contrast(a: string, b: string, mode: Mode): number {
  return contrastRatio(hex(a, mode), hex(b, mode))
}

describe('дизайн токенуудын тодрол (WCAG 2.2 AA)', () => {
  // [текст/өмнөх өнгө, дэвсгэр, доод хязгаар]
  const pairs: [string, string, number][] = [
    ['--ink', '--bg', 4.5],
    ['--ink', '--surface', 4.5],
    ['--ink', '--card', 4.5],
    ['--muted', '--bg', 4.5],
    ['--muted', '--surface', 4.5],
    ['--muted', '--card', 4.5],
    ['--on-ink', '--ink', 4.5],
    ['--on-band', '--band', 4.5],
    ['--on-band-muted', '--band', 4.5],
    ['--danger', '--bg', 4.5],
    ['--danger', '--card', 4.5],
    ['--cat-system-text', '--cat-system-bg', 4.5],
    ['--cat-system-text', '--bg', 4.5], // холбоосын өнгө
    ['--cat-map-text', '--cat-map-bg', 4.5],
    ['--cat-map-text', '--bg', 4.5],
    ['--cat-game-text', '--bg', 4.5],
    ['--cat-game-text', '--cat-game-bg', 4.5],
    ['--cat-content-text', '--cat-content-bg', 4.5],
    ['--cat-content-text', '--bg', 4.5],
    ['--cat-system', '--bg', 3],
    // Текст биш элемент (хүрээ, фокус, цэг): ≥ 3:1
    ['--line-strong', '--bg', 3],
    ['--focus', '--bg', 3],
    ['--focus', '--card', 3],
    ['--cat-game', '--bg', 3],
    ['--cat-content', '--bg', 2.5], // зөвхөн цэг; нэр нь заавал хажууд бичигдэнэ
  ]
  const modes: Mode[] = ['light', 'dark']
  it.each(modes.flatMap((m) => pairs.map(([fg, bg, min]) => [m, fg, bg, min] as const)))(
    '%s: %s / %s ≥ %s',
    (mode, fg, bg, min) => {
      expect(contrast(fg, bg, mode)).toBeGreaterThanOrEqual(min)
    },
  )
})

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = path.join(dir, f)
    return statSync(p).isDirectory() ? walk(p) : [p]
  })
}

describe('бүрэлдэхүүн хэсгүүд зөвхөн токен хэрэглэнэ', () => {
  const cssFiles = walk(path.join(root, 'src')).filter(
    (f) => f.endsWith('.css') && !f.endsWith(path.join('styles', 'tokens.css')),
  )

  it('CSS файл олдсон', () => {
    expect(cssFiles.length).toBeGreaterThan(5)
  })

  it.each(cssFiles.map((f) => [path.relative(root, f)]))('%s-д hex/rgb өнгө алга', (rel) => {
    const css = readFileSync(path.join(root, rel), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b/i)
    expect(css).not.toMatch(/\brgba?\(/i)
  })

  it('хөдөлгөөний хугацаа бүгд «багасгах» горимд 0 болно', () => {
    const durs = Object.keys(tokens).filter((k) => k.startsWith('--dur-'))
    expect(durs.length).toBeGreaterThan(2)
    const reduced = /:root\[data-motion='reduce'\]\s*{([\s\S]*?)}/.exec(tokensCss)?.[1] ?? ''
    for (const d of durs) expect(reduced).toContain(`${d}: 0ms`)
  })
})

describe('бараан горим', () => {
  it('анхдагч нь төхөөрөмжийн тохиргоо, сонголтоор дарна', () => {
    expect(tokens['color-scheme'] ?? /color-scheme:\s*light dark/.exec(tokensCss)?.[0]).toBeTruthy()
    expect(tokensCss).toMatch(/:root\[data-theme='light'\]\s*{\s*color-scheme: light;/)
    expect(tokensCss).toMatch(/:root\[data-theme='dark'\]\s*{\s*color-scheme: dark;/)
  })

  it('contrast.ts-ийн бараан дэвсгэр токентой ижил', () => {
    expect(hex('--bg', 'dark').toLowerCase()).toBe(DARK.bg)
    expect(hex('--card', 'dark').toLowerCase()).toBe(DARK.card)
  })

  // Админ ямар ч өнгө оруулсан бараан горимд уншигдана.
  it.each(['#2348E8', '#1F7A4D', '#D9412B', '#B7791F', '#000000', '#5B2C83', '#0E6E8C', '#FFEE00'])(
    'CMS-ийн %s ангилал бараан горимд тодролтой',
    (color) => {
      const d = darkCategory(color)
      expect(contrastRatio(d.text, d.background)).toBeGreaterThanOrEqual(4.5)
      expect(contrastRatio(d.text, DARK.bg)).toBeGreaterThanOrEqual(4.5)
      expect(contrastRatio(d.text, DARK.card)).toBeGreaterThanOrEqual(4.5)
      expect(contrastRatio(d.color, DARK.bg)).toBeGreaterThanOrEqual(3)
    },
  )

  it('анхдагч ангиллын бараан токен darkCategory()-тай таарна', () => {
    for (const [slug, base] of [
      ['system', '#2348e8'],
      ['map', '#1f7a4d'],
      ['game', '#d9412b'],
      ['content', '#b7791f'],
    ] as const) {
      const d = darkCategory(base)
      expect(hex(`--cat-${slug}-text`, 'dark')).toBe(d.text)
      expect(hex(`--cat-${slug}-bg`, 'dark')).toBe(d.background)
    }
  })
})
