import { describe, expect, it } from 'vitest'

import { langTarget } from '@/components/site/LangSwitch'

describe('langTarget (хэл солих товч)', () => {
  const en = ['/work/nomada', '/notes/first-note', '/about']
  const mn = ['/work/nomada', '/work/trap-mail', '/notes/first-note', '/about']

  it('орчуулагдсан хуудас руу ижил замаар', () => {
    expect(langTarget('/work/nomada', 'en', en)).toBe('/en/work/nomada')
    expect(langTarget('/en/work/nomada', 'mn', mn)).toBe('/work/nomada')
    expect(langTarget('/about', 'en', en)).toBe('/en/about')
  })

  it('орчуулаагүй бол 404 биш тухайн хэсгийн жагсаалт руу', () => {
    expect(langTarget('/work/trap-mail', 'en', en)).toBe('/en/work')
    expect(langTarget('/notes/only-mn', 'en', en)).toBe('/en/notes')
    expect(langTarget('/only-mn-page', 'en', en)).toBe('/en')
    expect(langTarget('/en/work/only-en', 'mn', mn)).toBe('/work')
  })

  it('үндсэн хэсгүүд үргэлж хоёр хэлээр', () => {
    expect(langTarget('/', 'en', [])).toBe('/en')
    expect(langTarget('/en', 'mn', [])).toBe('/')
    expect(langTarget('/work', 'en', [])).toBe('/en/work')
    expect(langTarget('/en/contact', 'mn', [])).toBe('/contact')
  })

  it('жагсаалт өгөөгүй бол хуучнаар (ижил зам)', () => {
    expect(langTarget('/work/trap-mail', 'en')).toBe('/en/work/trap-mail')
  })
})
