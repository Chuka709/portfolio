/**
 * Сайт доторх хайлт: build үеийн жижиг индекс (/search-index/{mn|en}) ба хөтөч дээрх хайлт.
 * Клиент ба сервер хоёулаа хэрэглэнэ, хамааралгүй, жижиг. Монгол кирилл: том/жижиг үсэг,
 * «ө→о», «ү→у», «ё→е», «й→и» гэж ижилсүүлнэ (гарын байрлал, хурдан бичихэд тохиромжтой).
 */

/** p: төсөл, n: тэмдэглэл, g: хуудас (бүлэг, CMS хуудас). */
export type SearchKind = 'p' | 'n' | 'g'

export type SearchItem = {
  k: SearchKind
  /** Гарчиг. */
  t: string
  /** Дэд мөр (ангилал, товч тайлбар). */
  d?: string
  /** Дотоод зам (хэлний угтвартай). */
  h: string
  /** Нэмэлт түлхүүр үг (стек, он, төсөл). Харагдахгүй, зөвхөн хайлтад. */
  x?: string
}

export type SearchIndex = { v: 1; items: SearchItem[] }

const LETTERS: Record<string, string> = { ө: 'о', ү: 'у' }

/** Харьцуулах хэлбэр: жижиг үсэг, диакритик хасах (й→и, ё→е, é→e), ө→о, ү→у, зай нэг. */
export function fold(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[өү]/g, (c) => LETTERS[c] ?? c)
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
}

type Prepared = { item: SearchItem; title: string; rest: string; order: number }

const KIND_WEIGHT: Record<SearchKind, number> = { p: 3, g: 2, n: 1 }

export function prepare(items: readonly SearchItem[]): Prepared[] {
  return items.map((item, order) => ({
    item,
    order,
    title: ` ${fold(item.t)}`,
    rest: ` ${fold([item.d, item.x].filter(Boolean).join(' '))}`,
  }))
}

/**
 * Үг бүр гарчиг эсвэл бусад талбарт байх ёстой (AND). Гарчгийн үгийн эхэнд таарвал илүү оноо.
 * Хоосон query бол хоосон жагсаалт (харах хэсэг өөрөө санал болгоно).
 */
export function search(prepared: readonly Prepared[], query: string, limit = 12): SearchItem[] {
  const q = fold(query)
  if (!q) return []
  const tokens = q.split(' ').slice(0, 6)
  const scored: { p: Prepared; score: number }[] = []
  for (const p of prepared) {
    let score = 0
    let ok = true
    for (const tok of tokens) {
      const word = ` ${tok}`
      if (p.title.includes(word)) score += 20
      else if (p.title.includes(tok)) score += 8
      else if (p.rest.includes(word)) score += 5
      else if (p.rest.includes(tok)) score += 2
      else {
        ok = false
        break
      }
    }
    if (!ok) continue
    if (p.title.startsWith(` ${q}`)) score += 30
    scored.push({ p, score: score * 10 + KIND_WEIGHT[p.item.k] })
  }
  scored.sort((a, b) => b.score - a.score || a.p.order - b.p.order)
  return scored.slice(0, limit).map((s) => s.p.item)
}

/** Индексийн JSON-ийг шалгаж, зөвхөн дотоод холбоостой мөрүүдийг үлдээнэ (буруу өгөгдлөөс хамгаална). */
export function parseIndex(data: unknown): SearchItem[] {
  if (!data || typeof data !== 'object' || (data as SearchIndex).v !== 1) return []
  const items = (data as SearchIndex).items
  if (!Array.isArray(items)) return []
  return items.filter(
    (i): i is SearchItem =>
      !!i &&
      (i.k === 'p' || i.k === 'n' || i.k === 'g') &&
      typeof i.t === 'string' &&
      typeof i.h === 'string' &&
      i.h.startsWith('/') &&
      !i.h.startsWith('//'),
  )
}
