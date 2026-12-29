import { readFileSync, readdirSync, statSync } from 'node:fs'
import path from 'node:path'

import { describe, expect, it } from 'vitest'

import { contrastRatio } from '@/lib/contrast'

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

function hex(name: string): string {
  let v = tokens[name]
  // var(--x) лавлагааг задлана
  for (let i = 0; i < 5 && v?.startsWith('var('); i++) v = tokens[v.slice(4, -1).trim()]
  if (!v || !/^#[0-9a-f]{6}$/i.test(v)) throw new Error(`${name} hex биш: ${v}`)
  return v
}

function contrast(a: string, b: string): number {
  return contrastRatio(hex(a), hex(b))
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
    ['--on-ink-muted', '--ink', 4.5],
    ['--danger', '--bg', 4.5],
    ['--danger', '--card', 4.5],
    ['--cat-system', '--cat-system-bg', 4.5],
    ['--cat-map-text', '--cat-map-bg', 4.5],
    ['--cat-game-text', '--cat-game-bg', 4.5],
    ['--cat-content-text', '--cat-content-bg', 4.5],
    ['--cat-content-text', '--bg', 4.5],
    ['--cat-system', '--bg', 4.5], // холбоосын өнгө
    // Текст биш элемент (хүрээ, фокус, цэг): ≥ 3:1
    ['--line-strong', '--bg', 3],
    ['--focus', '--bg', 3],
    ['--focus', '--card', 3],
    ['--cat-game', '--bg', 3],
    ['--cat-content', '--bg', 2.5], // зөвхөн цэг; нэр нь заавал хажууд бичигдэнэ
  ]
  it.each(pairs)('%s / %s ≥ %s', (fg, bg, min) => {
    expect(contrast(fg, bg)).toBeGreaterThanOrEqual(min)
  })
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
