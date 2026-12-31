import type { Payload } from 'payload'
import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('server-only', () => ({}))

const { inquiryEmail, notifyConfig, NOTIFY_PER_DAY, sendInquiryNotice } =
  await import('@/lib/notify')

const inquiry = {
  name: 'Бат',
  email: 'bat@example.com',
  intent: 'project' as const,
  budget: '3 сар',
  message: 'Сайн байна уу?\n<script>alert(1)</script>',
}
const meta = { id: 42, locale: 'mn' as const, serverUrl: 'https://munkhly.com/' }
// Хуурамч, энтропи багатай (gitleaks нууц гэж андуурахгүй).
const KEY = `re_${'x'.repeat(24)}`
const config = { apiKey: KEY, to: 'me@example.com', from: 'Portfolio <onboarding@resend.dev>' }
const payloadWith = (count: number) =>
  ({ count: vi.fn().mockResolvedValue({ totalDocs: count }) }) as unknown as Payload

afterEach(() => vi.unstubAllGlobals())

describe('захидлын имэйл мэдэгдэл', () => {
  it('тохиргоо бүрэн, зөв үед л асна', () => {
    expect(notifyConfig({})).toBeNull()
    expect(notifyConfig({ RESEND_API_KEY: KEY })).toBeNull()
    expect(notifyConfig({ RESEND_API_KEY: 'bad', CONTACT_NOTIFY_TO: 'me@example.com' })).toBeNull()
    expect(notifyConfig({ RESEND_API_KEY: KEY, CONTACT_NOTIFY_TO: 'not-an-email' })).toBeNull()
    expect(
      notifyConfig({
        RESEND_API_KEY: KEY,
        CONTACT_NOTIFY_TO: 'me@example.com',
        CONTACT_NOTIFY_FROM: 'X <a@b.mn>\nBcc: evil@example.com',
      }),
    ).toBeNull()
    expect(notifyConfig({ RESEND_API_KEY: KEY, CONTACT_NOTIFY_TO: 'me@example.com' })).toEqual(
      config,
    )
    expect(
      notifyConfig({
        RESEND_API_KEY: KEY,
        CONTACT_NOTIFY_TO: 'me@example.com',
        CONTACT_NOTIFY_FROM: 'munkhly.com <noreply@munkhly.com>',
      })?.from,
    ).toBe('munkhly.com <noreply@munkhly.com>')
  })

  it('гарчиг нэг мөр, текст энгийн, админы холбоостой', () => {
    const { subject, text } = inquiryEmail({ ...inquiry, name: 'Бат\r\nBcc: x' }, meta)
    expect(subject).not.toMatch(/[\r\n]/)
    expect(subject).toContain('Төсөл захиалах')
    expect(text).toContain('Төсөв, хугацаа: 3 сар')
    expect(text).toContain('https://munkhly.com/admin/collections/inquiries/42')
    expect(text).toContain(inquiry.message)
  })

  it('Resend-д зөв хүсэлт илгээнэ (хариулах хаяг нь зочных, давхардалгүй)', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response('{}', { status: 200 }))
    vi.stubGlobal('fetch', fetchMock)
    expect(await sendInquiryNotice(payloadWith(1), inquiry, meta, config)).toBe('sent')
    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe('https://api.resend.com/emails')
    expect(init.headers.Authorization).toBe(`Bearer ${KEY}`)
    expect(init.headers['Idempotency-Key']).toBe('inquiry-42')
    const body = JSON.parse(init.body)
    expect(body).toMatchObject({ to: ['me@example.com'], reply_to: 'bat@example.com' })
    expect(body.html).toBeUndefined()
  })

  it('тохиргоогүй, өдрийн хязгаар хэтэрсэн бол илгээхгүй; алдаа маягтыг унагахгүй', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response('{}', { status: 500 }))
    vi.stubGlobal('fetch', fetchMock)
    expect(await sendInquiryNotice(payloadWith(1), inquiry, meta, null)).toBe('skipped')
    expect(await sendInquiryNotice(payloadWith(NOTIFY_PER_DAY + 1), inquiry, meta, config)).toBe(
      'skipped',
    )
    expect(fetchMock).not.toHaveBeenCalled()
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(await sendInquiryNotice(payloadWith(1), inquiry, meta, config)).toBe('failed')
    fetchMock.mockRejectedValueOnce(new Error('network'))
    expect(await sendInquiryNotice(payloadWith(1), inquiry, meta, config)).toBe('failed')
    // Логт хувийн мэдээлэл бичихгүй.
    expect(JSON.stringify(log.mock.calls)).not.toContain('bat@example.com')
    log.mockRestore()
  })
})
