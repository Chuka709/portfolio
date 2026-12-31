import 'server-only'

import type { Payload } from 'payload'

import type { InquiryInput } from '@/lib/inquiry'

/**
 * «Холбоо барих» маягтаар захидал ирэхэд эзэнд имэйлээр мэдэгдэнэ (Resend, үнэгүй багц: өдөрт 100).
 * Захидал аль хэдийн DB-д хадгалагдсан тул илгээлт амжилтгүй болсон ч маягт унахгүй; хариуны дараа
 * (after) явна, тиймээс маягтыг удаашруулахгүй. Энгийн текст (HTML-гүй) тул зочны бичсэн зүйл
 * имэйлд код болж ажиллахгүй. Логт зөвхөн статус код (хувийн мэдээлэл бичихгүй).
 * Тохиргоо: docs/setup.md «Захидлын имэйл мэдэгдэл».
 */
const RESEND_URL = 'https://api.resend.com/emails'
/** Resend-ийн туршилтын илгээгч: домэйн баталгаажуулаагүй үед зөвхөн өөрийн бүртгэлийн имэйл рүү илгээнэ. */
const DEFAULT_FROM = 'Portfolio <onboarding@resend.dev>'
/** Спам довтолгоонд inbox болон өдрийн квотыг хамгаална (захидал админд хадгалагдсаар). */
export const NOTIFY_PER_DAY = 40

const EMAIL_RE = /^[^\s@<>"'(),;:\\]+@[^\s@<>"'(),;:\\]+\.[a-z]{2,}$/i
// «Нэр <name@domain>» эсвэл зөвхөн имэйл; мөр шилжүүлэлтгүй.
const FROM_RE = /^(?:[^<>\r\n"]{1,60} )?<?[^\s@<>"'(),;:\\]+@[^\s@<>"'(),;:\\]+\.[a-z]{2,}>?$/i

export type NotifyConfig = { apiKey: string; to: string; from: string }

/** Тохиргоо бүрэн бөгөөд зөв үед л; эс бөгөөс null (мэдэгдэл унтраастай). */
export function notifyConfig(
  env: Record<string, string | undefined> = process.env,
): NotifyConfig | null {
  const apiKey = env.RESEND_API_KEY?.trim() ?? ''
  const to = env.CONTACT_NOTIFY_TO?.trim() ?? ''
  const from = env.CONTACT_NOTIFY_FROM?.trim() || DEFAULT_FROM
  if (!/^re_[A-Za-z0-9_]{10,}$/.test(apiKey) || !EMAIL_RE.test(to) || !FROM_RE.test(from))
    return null
  return { apiKey, to, from }
}

const INTENT_LABEL: Record<InquiryInput['intent'], string> = {
  job: 'Ажлын санал',
  project: 'Төсөл захиалах',
  partner: 'Хамтран бүтээх',
  hi: 'Зүгээр мэндлэх',
}

const oneLine = (s: string, max: number) => s.replace(/[\r\n\t]+/g, ' ').slice(0, max)

export function inquiryEmail(
  inquiry: InquiryInput,
  { id, locale, serverUrl }: { id: number | string; locale: 'mn' | 'en'; serverUrl: string },
) {
  const intent = INTENT_LABEL[inquiry.intent]
  const subject = oneLine(`Шинэ захидал: ${inquiry.name} (${intent})`, 140)
  const text = [
    `${inquiry.name} <${inquiry.email}> «Холбоо барих» маягтаар бичлээ.`,
    '',
    `Зорилго: ${intent}`,
    ...(inquiry.budget ? [`Төсөв, хугацаа: ${inquiry.budget}`] : []),
    `Хэл: ${locale === 'en' ? 'англи' : 'монгол'}`,
    '',
    inquiry.message,
    '',
    '—',
    'Энэ имэйлд «Хариулах» дарвал шууд илгээгч рүү очно.',
    `Админд: ${serverUrl.replace(/\/$/, '')}/admin/collections/inquiries/${encodeURIComponent(String(id))}`,
  ].join('\n')
  return { subject, text }
}

export async function sendInquiryNotice(
  payload: Payload,
  inquiry: InquiryInput,
  meta: { id: number | string; locale: 'mn' | 'en'; serverUrl: string },
  config: NotifyConfig | null = notifyConfig(),
): Promise<'sent' | 'skipped' | 'failed'> {
  if (!config) return 'skipped'
  try {
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
    const { totalDocs } = await payload.count({
      collection: 'inquiries',
      overrideAccess: true,
      where: { createdAt: { greater_than: since } },
    })
    if (totalDocs > NOTIFY_PER_DAY) return 'skipped'

    const { subject, text } = inquiryEmail(inquiry, meta)
    const res = await fetch(RESEND_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        'Content-Type': 'application/json',
        // Дахин оролдлого давхар имэйл илгээхгүй.
        'Idempotency-Key': `inquiry-${meta.id}`,
      },
      body: JSON.stringify({
        from: config.from,
        to: [config.to],
        reply_to: inquiry.email,
        subject,
        text,
      }),
      signal: AbortSignal.timeout(8000),
      cache: 'no-store',
    })
    if (!res.ok) {
      console.error('inquiry-notify: Resend хариу', res.status)
      return 'failed'
    }
    return 'sent'
  } catch (error) {
    console.error(
      'inquiry-notify: илгээж чадсангүй',
      error instanceof Error ? error.name : 'unknown',
    )
    return 'failed'
  }
}
