import { describe, expect, it } from 'vitest'

import { fold, parseIndex, prepare, search, type SearchItem } from '@/lib/search'

const items: SearchItem[] = [
  { k: 'p', t: 'Nomada', d: 'Систем · GPS хяналтын платформ', h: '/work/nomada', x: 'Next.js Supabase 2026' },
  { k: 'p', t: 'Газрын зураг', d: 'Газрын зураг · Өөрийн суурь зураг', h: '/work/map', x: 'MapLibre' },
  { k: 'p', t: 'Шагайн аян', d: 'Тоглоом', h: '/work/shagai', x: 'Expo' },
  { k: 'n', t: 'Supabase-ийн үнэгүй багцад багтаах', d: 'Ачаалал', h: '/notes/supabase', x: 'Nomada' },
  { k: 'g', t: 'Холбоо барих', h: '/contact' },
]
const prepared = prepare(items)
const titles = (q: string) => search(prepared, q).map((i) => i.t)

describe('хайлт', () => {
  it('кирилл үсгийг ижилсүүлнэ (ө→о, ү→у, й→и, ё→е), том жижиг', () => {
    expect(fold('Өөрийн ҮНЭГҮЙ Шагайн ёс')).toBe('оориин унэгуи шагаин ес')
    expect(fold('  Next.js — Supabase ')).toBe('next js supabase')
  })

  it('ө, ү-гүй бичсэн ч олно', () => {
    expect(titles('оорийн')).toContain('Газрын зураг')
    expect(titles('унэгуи')).toEqual(['Supabase-ийн үнэгүй багцад багтаах'])
  })

  it('гарчгийн таарц эхэнд, бусад талбарын таарц дараа', () => {
    expect(titles('nomada')).toEqual(['Nomada', 'Supabase-ийн үнэгүй багцад багтаах'])
    expect(titles('supabase')[0]).toBe('Supabase-ийн үнэгүй багцад багтаах')
  })

  it('бүх үг таарах ёстой (AND), үгийн хэсгээр ч', () => {
    expect(titles('газ зур')).toEqual(['Газрын зураг'])
    expect(titles('газ expo')).toEqual([])
    expect(titles('stack-гүй-үг')).toEqual([])
  })

  it('стек, оноор хайна; хоосон query хоосон', () => {
    expect(titles('maplibre')).toEqual(['Газрын зураг'])
    expect(titles('2026')).toEqual(['Nomada'])
    expect(titles('   ')).toEqual([])
  })

  it('индекс: буруу бүтэц, гадаад холбоосыг хаяна', () => {
    expect(parseIndex(null)).toEqual([])
    expect(parseIndex({ v: 2, items })).toEqual([])
    const parsed = parseIndex({
      v: 1,
      items: [
        ...items,
        { k: 'p', t: 'x', h: 'https://evil.example' },
        { k: 'p', t: 'x', h: '//evil.example' },
        { k: 'z', t: 'x', h: '/a' },
        { k: 'p', t: 1, h: '/b' },
      ],
    })
    expect(parsed).toEqual(items)
  })
})
