import { describe, expect, it } from 'vitest'

import { clientIp, parseInquiry } from '@/lib/inquiry'
import { readingMinutes } from '@/lib/siteHelpers'

const form = (o: Record<string, string>) => {
  const f = new FormData()
  for (const [k, v] of Object.entries(o)) f.set(k, v)
  return f
}
const good = {
  intent: 'project',
  name: '  Бат   Болд ',
  email: 'Bat@Example.MN ',
  budget: '3 сар',
  message: 'Сайн байна уу, систем хийлгэмээр байна.',
  consent: 'on',
}

describe('parseInquiry', () => {
  it('зөв утгыг цэвэрлэж буцаана (зай, том үсэг)', () => {
    const r = parseInquiry(form(good))
    expect(r).toEqual({
      ok: true,
      data: {
        name: 'Бат Болд',
        email: 'bat@example.mn',
        intent: 'project',
        budget: '3 сар',
        message: 'Сайн байна уу, систем хийлгэмээр байна.',
      },
    })
  })

  it('төсвийг зөвхөн «Төсөл захиалах» үед хадгална', () => {
    const r = parseInquiry(form({ ...good, intent: 'hi' }))
    expect(r.ok && r.data.budget).toBeNull()
  })

  it('honeypot бөглөгдвөл спам (хадгалахгүй)', () => {
    expect(parseInquiry(form({ ...good, website: 'http://spam' }))).toEqual({
      ok: false,
      spam: true,
    })
  })

  it('буруу утга бүрт талбарын алдаа', () => {
    const r = parseInquiry(
      form({
        intent: 'other',
        name: 'A',
        email: 'a@b',
        message: 'богино',
        budget: 'x'.repeat(121),
      }),
    )
    expect(r.ok).toBe(false)
    if (!r.ok && 'errors' in r) {
      expect(Object.keys(r.errors).sort()).toEqual(
        ['budget', 'consent', 'email', 'intent', 'message', 'name'].sort(),
      )
    }
  })

  it('имэйлд HTML, мөр шилжүүлэх, урт хязгаар', () => {
    for (const email of ['a<b>@x.mn', 'a@x.mn\nBcc: c@d.mn', `${'a'.repeat(120)}@x.mn`]) {
      const r = parseInquiry(form({ ...good, email }))
      expect(r.ok).toBe(false)
    }
  })

  it('хяналтын тэмдэгтийг хасна', () => {
    const r = parseInquiry(form({ ...good, message: 'Сайн\u0000 байна уу, санал байна.\u0007' }))
    expect(r.ok && r.data.message).toBe('Сайн байна уу, санал байна.')
  })
})

describe('clientIp', () => {
  it('x-forwarded-for-ийн эхнийг, эс бөгөөс x-real-ip', () => {
    expect(clientIp(new Headers({ 'x-forwarded-for': '203.0.113.9, 10.0.0.1' }))).toBe(
      '203.0.113.9',
    )
    expect(clientIp(new Headers({ 'x-real-ip': '198.51.100.2' }))).toBe('198.51.100.2')
    expect(clientIp(new Headers())).toBe('unknown')
  })
})

describe('readingMinutes', () => {
  it('Lexical текстээс (~200 үг/мин), хамгийн багадаа 1', () => {
    const doc = (n: number) => ({
      root: { children: [{ children: [{ text: 'үг '.repeat(n) }] }] },
    })
    expect(readingMinutes(doc(10))).toBe(1)
    expect(readingMinutes(doc(1000))).toBe(5)
    expect(readingMinutes(null)).toBe(1)
  })
})
