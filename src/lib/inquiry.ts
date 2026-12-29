/**
 * «Холбоо барих» маягтын серверийн шалгалт (цэвэр функц, тестлэгдэнэ). Клиентийн шалгалтад
 * найдахгүй: бүх утгыг энд дахин шалгаж, зөвхөн зөвшөөрсөн талбарыг буцаана.
 */
import { type Intent, INTENT_VALUES, LIMITS } from './inquiryLimits'

export { INTENT_VALUES, LIMITS, type Intent }

export type InquiryInput = {
  name: string
  email: string
  intent: Intent
  budget: string | null
  message: string
}

export type FieldErrors = Partial<
  Record<'name' | 'email' | 'intent' | 'message' | 'consent' | 'budget', string>
>

export type ParseResult =
  { ok: true; data: InquiryInput } | { ok: false; errors: FieldErrors } | { ok: false; spam: true }

// Энгийн, хатуу: зай, <>, хашилтгүй; домэйнд цэг.
const EMAIL_RE = /^[^\s@<>"'(),;:\\]+@[^\s@<>"'(),;:\\]+\.[a-z]{2,}$/i
// Хяналтын тэмдэгт (мөр шилжүүлэхээс бусад).
const CONTROL_RE = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g

const text = (v: FormDataEntryValue | null): string =>
  typeof v === 'string' ? v.normalize('NFC').replace(CONTROL_RE, '').trim() : ''

const MESSAGES = {
  mn: {
    intent: 'Холбогдох зорилгоо сонгоно уу.',
    name: 'Нэрээ бичнэ үү.',
    nameLong: `Нэр ${LIMITS.name} тэмдэгтээс ихгүй.`,
    email: 'Имэйлээ бичнэ үү.',
    emailBad: 'Имэйл хаяг буруу байна. Жишээ: name@example.com',
    budget: `${LIMITS.budget} тэмдэгтээс ихгүй.`,
    message: `Мессежээ дор хаяж ${LIMITS.messageMin} тэмдэгтээр бичнэ үү.`,
    messageLong: `Мессеж ${LIMITS.message} тэмдэгтээс ихгүй.`,
    consent: 'Мэдээллийг хариу өгөхөд ашиглахыг зөвшөөрнө үү.',
  },
  en: {
    intent: 'Please choose what you would like to talk about.',
    name: 'Please enter your name.',
    nameLong: `Name must be at most ${LIMITS.name} characters.`,
    email: 'Please enter your email.',
    emailBad: 'This email address looks wrong. Example: name@example.com',
    budget: `At most ${LIMITS.budget} characters.`,
    message: `Please write at least ${LIMITS.messageMin} characters.`,
    messageLong: `Message must be at most ${LIMITS.message} characters.`,
    consent: 'Please agree that your details are used only to reply.',
  },
} as const

export function parseInquiry(form: Pick<FormData, 'get'>, locale: 'mn' | 'en' = 'mn'): ParseResult {
  const m = MESSAGES[locale]
  // Bot: нуугдсан талбар бөглөгдсөн бол чимээгүй хаяна (амжилттай мэт харагдуулна).
  if (text(form.get('website'))) return { ok: false, spam: true }

  const name = text(form.get('name')).replace(/\s+/g, ' ')
  const email = text(form.get('email')).toLowerCase()
  const intent = text(form.get('intent'))
  const budget = text(form.get('budget')).replace(/\s+/g, ' ')
  const message = text(form.get('message'))
  const consent = form.get('consent')

  const errors: FieldErrors = {}
  if (!INTENT_VALUES.includes(intent as Intent)) errors.intent = m.intent
  if (name.length < 2) errors.name = m.name
  else if (name.length > LIMITS.name) errors.name = m.nameLong
  if (!email) errors.email = m.email
  else if (email.length > LIMITS.email || !EMAIL_RE.test(email)) errors.email = m.emailBad
  if (budget.length > LIMITS.budget) errors.budget = m.budget
  if (message.length < LIMITS.messageMin) errors.message = m.message
  else if (message.length > LIMITS.message) errors.message = m.messageLong
  if (consent !== 'on') errors.consent = m.consent

  if (Object.keys(errors).length) return { ok: false, errors }
  return {
    ok: true,
    data: {
      name,
      email,
      intent: intent as Intent,
      budget: intent === 'project' && budget ? budget : null,
      message,
    },
  }
}

/** Хүсэлтийн IP: Vercel-ийн x-forwarded-for-ийн эхнийх (прокси нэмсэн), эс бөгөөс x-real-ip. */
export function clientIp(h: Pick<Headers, 'get'>): string {
  const fwd = h.get('x-forwarded-for')?.split(',')[0]?.trim()
  return (fwd || h.get('x-real-ip') || 'unknown').slice(0, 64)
}
