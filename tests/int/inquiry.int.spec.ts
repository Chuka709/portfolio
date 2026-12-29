import type { Payload } from 'payload'
import { beforeAll, describe, expect, it } from 'vitest'

import { GLOBAL_PER_HOUR, PER_IP_PER_HOUR, hashIp, isRateLimited } from '@/lib/rateLimit'

import { getTestPayload } from './helpers'

let payload: Payload

const add = (ipHash: string, n: number) =>
  Promise.all(
    Array.from({ length: n }, (_, i) =>
      payload.create({
        collection: 'inquiries',
        overrideAccess: true,
        data: {
          name: `Хүн ${i}`,
          email: `p${i}@test.local`,
          intent: 'hi',
          message: 'Сайн байна уу, санал байна.',
          ipHash,
        },
      }),
    ),
  )

describe('Холбоо барих: давтамжийн хязгаар', () => {
  beforeAll(async () => {
    payload = await getTestPayload()
    await payload.delete({
      collection: 'inquiries',
      where: { id: { exists: true } },
      overrideAccess: true,
    })
  })

  it('IP-г хадгалахгүй: тогтмол урттай HMAC, IP өөрөө агуулагдахгүй', () => {
    const h = hashIp('203.0.113.9')
    expect(h).toMatch(/^[0-9a-f]{32}$/)
    expect(h).toBe(hashIp('203.0.113.9'))
    expect(h).not.toBe(hashIp('203.0.113.10'))
  })

  it(`нэг IP-ээс цагт ${PER_IP_PER_HOUR} хүртэл`, async () => {
    const a = hashIp('198.51.100.1')
    expect(await isRateLimited(payload, a)).toBe(false)
    await add(a, PER_IP_PER_HOUR)
    expect(await isRateLimited(payload, a)).toBe(true)
    expect(await isRateLimited(payload, hashIp('198.51.100.2'))).toBe(false)
  })

  it(`бүх сайтаас цагт ${GLOBAL_PER_HOUR} хүртэл`, async () => {
    for (let i = 0; i < GLOBAL_PER_HOUR; i++) await add(hashIp(`192.0.2.${i}`), 1)
    expect(await isRateLimited(payload, hashIp('192.0.2.250'))).toBe(true)
  })

  it('ipHash нь нийтийн API-аар уншигдахгүй (нэвтрээгүй хүн хүсэлт огт уншихгүй)', async () => {
    await expect(payload.find({ collection: 'inquiries', overrideAccess: false })).rejects.toThrow()
  })
})
