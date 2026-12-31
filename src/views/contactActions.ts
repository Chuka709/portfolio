'use server'

import config from '@payload-config'
import { headers } from 'next/headers'
import { after } from 'next/server'
import { getPayload } from 'payload'

import { clientIp, type FieldErrors, parseInquiry } from '@/lib/inquiry'
import { env } from '@/lib/env'
import { sendInquiryNotice } from '@/lib/notify'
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
 * Шалгалт, honeypot, IP тутмын хязгаар → зөвхөн зөвшөөрсөн талбарыг Inquiries-д бичнэ,
 * дараа нь эзэнд имэйлээр мэдэгдэнэ (lib/notify, тохируулсан бол).
 * Алдааны дэлгэрэнгүйг хэрэглэгчид харуулахгүй.
 */
const TEXT = {
  mn: {
    fix: 'Тэмдэглэсэн талбаруудыг засна уу.',
    limited: 'Хэт олон хүсэлт ирлээ. Нэг цагийн дараа дахин оролдоно уу, эсвэл имэйлээр бичээрэй.',
    failed: 'Одоогоор илгээж чадсангүй. Түр хүлээгээд дахин оролдоно уу, эсвэл имэйлээр бичээрэй.',
  },
  en: {
    fix: 'Please fix the highlighted fields.',
    limited: 'Too many requests. Please try again in an hour, or write to me by email.',
    failed: 'Could not send right now. Please try again shortly, or write to me by email.',
  },
} as const

export async function submitInquiry(_prev: ContactState, form: FormData): Promise<ContactState> {
  const locale = form.get('locale') === 'en' ? 'en' : 'mn'
  const tx = TEXT[locale]
  const parsed = parseInquiry(form, locale)
  if (!parsed.ok) {
    if ('spam' in parsed) return { status: 'sent' }
    return {
      status: 'error',
      message: tx.fix,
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
    const doc = await payload.create({
      collection: 'inquiries',
      overrideAccess: true,
      data: { ...parsed.data, handled: false, ipHash },
    })
    // Имэйл мэдэгдэл хариуны дараа: маягтыг удаашруулахгүй, амжилтгүй болсон ч захидал хадгалагдсан.
    after(() =>
      sendInquiryNotice(payload, parsed.data, { id: doc.id, locale, serverUrl: env.serverUrl }),
    )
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
