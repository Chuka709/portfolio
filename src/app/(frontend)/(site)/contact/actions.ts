'use server'

import config from '@payload-config'
import { headers } from 'next/headers'
import { getPayload } from 'payload'

import { clientIp, type FieldErrors, parseInquiry } from '@/lib/inquiry'
import { hashIp, isRateLimited } from '@/lib/rateLimit'

export type ContactState =
  | { status: 'idle' }
  | { status: 'sent' }
  | { status: 'error'; message: string; errors?: FieldErrors; values: Values }

/** React маягтыг action-ий дараа цэвэрлэдэг тул алдааны үед бичсэнийг буцааж өгнө. */
type Values = Record<'name' | 'email' | 'intent' | 'budget' | 'message', string>

const LIMIT = 2000
const valuesOf = (form: FormData): Values => {
  const v = (k: string) => {
    const x = form.get(k)
    return typeof x === 'string' ? x.slice(0, LIMIT) : ''
  }
  return {
    name: v('name'),
    email: v('email'),
    intent: v('intent'),
    budget: v('budget'),
    message: v('message'),
  }
}

/**
 * «Холбоо барих» маягт. Next.js server action нь Origin-ыг Host-той тулгаж (CSRF) шалгадаг.
 * Шалгалт, honeypot, IP тутмын хязгаар → зөвхөн зөвшөөрсөн талбарыг Inquiries-д бичнэ.
 * Алдааны дэлгэрэнгүйг хэрэглэгчид харуулахгүй.
 */
export async function submitInquiry(_prev: ContactState, form: FormData): Promise<ContactState> {
  const parsed = parseInquiry(form)
  if (!parsed.ok) {
    if ('spam' in parsed) return { status: 'sent' }
    return {
      status: 'error',
      message: 'Тэмдэглэсэн талбаруудыг засна уу.',
      errors: parsed.errors,
      values: valuesOf(form),
    }
  }

  try {
    const payload = await getPayload({ config })
    const ipHash = hashIp(clientIp(await headers()))
    if (await isRateLimited(payload, ipHash)) {
      return {
        status: 'error',
        message:
          'Хэт олон хүсэлт ирлээ. Нэг цагийн дараа дахин оролдоно уу, эсвэл имэйлээр бичээрэй.',
        values: valuesOf(form),
      }
    }
    await payload.create({
      collection: 'inquiries',
      overrideAccess: true,
      data: { ...parsed.data, handled: false, ipHash },
    })
    return { status: 'sent' }
  } catch (error) {
    console.error('inquiry: хадгалж чадсангүй', error instanceof Error ? error.message : 'unknown')
    return {
      status: 'error',
      message:
        'Одоогоор илгээж чадсангүй. Түр хүлээгээд дахин оролдоно уу, эсвэл имэйлээр бичээрэй.',
      values: valuesOf(form),
    }
  }
}
