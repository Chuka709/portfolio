import { createHmac } from 'node:crypto'

import type { Payload } from 'payload'

/**
 * «Холбоо барих» маягтын давтамжийн хязгаар. Serverless-д санах ой найдваргүй тул DB-ээр:
 * нэг IP-ээс цагт 3, бүх сайтаас цагт 30 хүсэлт (спам, үнэгүй багцын хязгаараас хамгаална).
 * IP-г хадгалахгүй: PAYLOAD_SECRET-ээр HMAC хийсэн hash (32 тэмдэгт).
 */
export const PER_IP_PER_HOUR = 3
export const GLOBAL_PER_HOUR = 30

export function hashIp(ip: string): string {
  const secret = process.env.PAYLOAD_SECRET || ''
  return createHmac('sha256', secret).update(`inquiry:${ip}`).digest('hex').slice(0, 32)
}

export async function isRateLimited(payload: Payload, ipHash: string): Promise<boolean> {
  const since = new Date(Date.now() - 60 * 60 * 1000).toISOString()
  const [perIp, total] = await Promise.all([
    payload.count({
      collection: 'inquiries',
      overrideAccess: true,
      where: { and: [{ ipHash: { equals: ipHash } }, { createdAt: { greater_than: since } }] },
    }),
    payload.count({
      collection: 'inquiries',
      overrideAccess: true,
      where: { createdAt: { greater_than: since } },
    }),
  ])
  return perIp.totalDocs >= PER_IP_PER_HOUR || total.totalDocs >= GLOBAL_PER_HOUR
}
