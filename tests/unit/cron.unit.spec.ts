import { describe, expect, it } from 'vitest'

import { isCronRequest } from '@/lib/cron'

const SECRET = 'x'.repeat(40)
const h = (v?: string) => new Headers(v ? { authorization: v } : {})

describe('Vercel Cron-ын нууц', () => {
  it('зөв Bearer нууцыг хүлээн авна', () => {
    expect(isCronRequest(h(`Bearer ${SECRET}`), SECRET)).toBe(true)
  })
  it.each([undefined, 'Bearer', `Bearer ${SECRET}x`, `bearer ${SECRET}`, SECRET])(
    '%s татгалзана',
    (v) => expect(isCronRequest(h(v), SECRET)).toBe(false),
  )
  it('нууц тохируулаагүй эсвэл богино бол хэзээ ч зөвшөөрөхгүй', () => {
    expect(isCronRequest(h('Bearer '), '')).toBe(false)
    expect(isCronRequest(h('Bearer short'), 'short')).toBe(false)
  })
})
