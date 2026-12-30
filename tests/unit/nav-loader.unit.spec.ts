import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { NAV_LOADER_SCRIPT, SPECULATION_RULES } from '@/lib/navLoader'

/**
 * Хуудас ачаалах тэмдгийн inline скрипт: хэзээ гарах, хэзээ гарахгүй. DOM-ын оронд жижиг
 * хуурамч объект (жинхэнэ шилжилт хийгдэхгүй); хөтөч дээрх шалгалт tests/browser-д.
 */
class FakeElement {
  constructor(private anchor: Record<string, unknown> | null) {}
  closest() {
    return this.anchor
  }
}

type Handler = (e: Record<string, unknown>) => void

describe('NAV_LOADER_SCRIPT', () => {
  let dataset: Record<string, string>
  let onClick: Handler
  let onPageshow: () => void

  beforeEach(() => {
    vi.useFakeTimers()
    dataset = {}
    const document = {
      documentElement: { dataset },
      addEventListener: (type: string, fn: Handler) => {
        if (type === 'click') onClick = fn
      },
    }
    const location = new URL('https://munkhly.com/work?x=1')
    const addEventListener = (type: string, fn: () => void) => {
      if (type === 'pageshow') onPageshow = fn
    }
    new Function('document', 'location', 'Element', 'addEventListener', NAV_LOADER_SCRIPT)(
      document,
      location,
      FakeElement,
      addEventListener,
    )
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  const anchor = (href: string, attrs: Record<string, string> = {}) => ({
    href: new URL(href, 'https://munkhly.com/work?x=1').href,
    target: attrs.target ?? '',
    hasAttribute: (n: string) => n in attrs,
  })

  const click = (a: ReturnType<typeof anchor> | null, init: Record<string, unknown> = {}) => {
    const e = {
      defaultPrevented: false,
      button: 0,
      metaKey: false,
      ctrlKey: false,
      shiftKey: false,
      altKey: false,
      target: new FakeElement(a),
      ...init,
    }
    onClick(e)
    return e
  }

  it('дотоод холбоос: 300 мс-ээс өмнө харагдахгүй, дараа нь харагдана', () => {
    click(anchor('/notes'))
    vi.advanceTimersByTime(299)
    expect(dataset.loading).toBeUndefined()
    vi.advanceTimersByTime(1)
    expect(dataset.loading).toBe('')
  })

  it('bfcache-аас сэргэхэд (pageshow) ба 15 с-ийн дараа нуугдана', () => {
    click(anchor('/contact'))
    vi.advanceTimersByTime(300)
    expect(dataset.loading).toBe('')
    onPageshow()
    expect(dataset.loading).toBeUndefined()

    click(anchor('/work?x=2'))
    vi.advanceTimersByTime(300)
    expect(dataset.loading).toBe('')
    vi.advanceTimersByTime(15000)
    expect(dataset.loading).toBeUndefined()
  })

  it.each([
    ['гадны', anchor('https://example.com/'), {}],
    ['ижил хуудасны #', anchor('/work?x=1#main'), {}],
    ['шинэ таб', anchor('/notes', { target: '_blank' }), {}],
    ['татах файл', anchor('/cv.pdf', { download: '' }), {}],
    ['API', anchor('/api/media/file/x.png'), {}],
    ['админ', anchor('/admin'), {}],
    ['Ctrl-тэй', anchor('/notes'), { ctrlKey: true }],
    ['⌘-тэй', anchor('/notes'), { metaKey: true }],
    ['дунд товч', anchor('/notes'), { button: 1 }],
    ['холбоос биш', null, {}],
  ] as const)('%s: тэмдэг гарахгүй', (_name, a, init) => {
    click(a, init)
    vi.advanceTimersByTime(1000)
    expect(dataset.loading).toBeUndefined()
  })

  it('өөр код шилжилтийг цуцалсан бол (preventDefault) тэмдэг гарахгүй', () => {
    const e = click(anchor('/notes'))
    e.defaultPrevented = true
    vi.advanceTimersByTime(1000)
    expect(dataset.loading).toBeUndefined()
  })
})

describe('SPECULATION_RULES', () => {
  const rules = JSON.parse(SPECULATION_RULES)
  const rule = rules.prerender[0]

  it('зөвхөн урьдчилан ачаалах (prerender), хулгана зогсох үед', () => {
    expect(Object.keys(rules)).toEqual(['prerender'])
    expect(rule.eagerness).toBe('moderate')
  })

  it('админ, API, урьдчилан харах, татах файл, шинэ таб алгасна', () => {
    const json = JSON.stringify(rule.where)
    for (const p of ['/admin', '/admin/*', '/api/*', '/preview/*']) expect(json).toContain(`"${p}"`)
    expect(json).toContain('[download]')
    expect(json).toContain('[target=_blank]')
  })
})
