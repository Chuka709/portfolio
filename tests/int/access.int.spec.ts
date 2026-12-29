import type { Payload } from 'payload'
import sharp from 'sharp'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import type { User } from '@/payload-types'

import { createUser, getCategoryId, getTestPayload, PASSWORD, resetDb } from './helpers'

let payload: Payload
let admin: User
let editor: User

async function pngFile(name: string) {
  const data = await sharp({
    create: { width: 64, height: 40, channels: 3, background: '#2348E8' },
  })
    .png()
    .toBuffer()
  return { data, mimetype: 'image/png', name, size: data.length }
}

async function media(alt: string) {
  return payload.create({
    collection: 'media',
    data: { alt },
    file: await pngFile(`${alt}.png`),
    overrideAccess: true,
  })
}

describe('Эрх ба аюулгүй байдал', () => {
  beforeAll(async () => {
    payload = await getTestPayload()
    await resetDb(payload)
    admin = await createUser(payload, 'admin@test.local', ['admin'], { first: true })
    editor = await createUser(payload, 'editor@test.local', ['editor'])
  })

  afterAll(async () => {
    await resetDb(payload)
  })

  it('нэвтрээгүй хүн ноорог төслийг харахгүй, нийтлэгдсэнийг харна', async () => {
    const category = await getCategoryId(payload)
    const cover = await media('cover')
    const screens = await Promise.all([media('s1'), media('s2'), media('s3')])

    const draft = await payload.create({
      collection: 'projects',
      draft: true,
      data: { title: 'Ноорог', slug: 'noorog', _status: 'draft' },
      overrideAccess: true,
    })
    const published = await payload.create({
      collection: 'projects',
      data: {
        title: 'Nomada',
        slug: 'nomada',
        _status: 'published',
        category,
        status: 'in-development',
        summary: 'GPS хяналтын платформ',
        periodStart: '2026-01-01T00:00:00.000Z',
        role: 'Бүрэн стек',
        stack: [{ label: 'Next.js' }],
        cover: cover.id,
        desktopScreens: screens.map((s) => s.id),
        problem: 'Асуудал',
        solution: 'Шийдэл',
        features: [
          { title: 'A', text: 'a' },
          { title: 'B', text: 'b' },
          { title: 'C', text: 'c' },
        ],
      },
      overrideAccess: true,
    })

    const publicView = await payload.find({ collection: 'projects', overrideAccess: false })
    const ids = publicView.docs.map((d) => d.id)
    expect(ids).toContain(published.id)
    expect(ids).not.toContain(draft.id)

    const staffView = await payload.find({
      collection: 'projects',
      draft: true,
      overrideAccess: false,
      user: editor,
    })
    expect(staffView.docs.map((d) => d.id)).toContain(draft.id)
  })

  it('заавал талбар дутуу бол нийтлэхгүй', async () => {
    await expect(
      payload.create({
        collection: 'projects',
        // Заавал талбаргүй өгөгдөл: төрлийн шалгалтыг зориуд алгасна.
        data: { title: 'Дутуу', slug: 'dutuu', _status: 'published' } as never,
        overrideAccess: true,
      }),
    ).rejects.toThrow()
  })

  it('нэвтрээгүй хүн төсөл үүсгэж чадахгүй', async () => {
    await expect(
      payload.create({
        collection: 'projects',
        draft: true,
        data: { title: 'x', slug: 'x' },
        overrideAccess: false,
      }),
    ).rejects.toThrow()
  })

  it('editor хэрэглэгч нэмж, өөрийгөө admin болгож чадахгүй', async () => {
    await expect(
      payload.create({
        collection: 'users',
        data: { email: 'x@test.local', password: PASSWORD, roles: ['admin'] },
        overrideAccess: false,
        user: editor,
      }),
    ).rejects.toThrow()

    const updated = await payload.update({
      collection: 'users',
      id: editor.id,
      data: { roles: ['admin'] },
      overrideAccess: false,
      user: editor,
    })
    expect(updated.roles).toEqual(['editor'])
  })

  it('editor бусдын бүртгэлийг харахгүй', async () => {
    const { docs } = await payload.find({
      collection: 'users',
      overrideAccess: false,
      user: editor,
    })
    expect(docs.map((d) => d.id)).toEqual([editor.id])
  })

  it('12 тэмдэгтээс богино нууц үг татгалзана', async () => {
    await expect(
      payload.create({
        collection: 'users',
        data: { email: 'short@test.local', password: 'short', roles: ['editor'] },
        overrideAccess: true,
      }),
    ).rejects.toThrow(/12/)
  })

  it('5 удаа буруу оролдсоны дараа бүртгэл түгжигдэнэ', async () => {
    const victim = await createUser(payload, 'lock@test.local', ['editor'])
    for (let i = 0; i < 5; i++) {
      await expect(
        payload.login({
          collection: 'users',
          data: { email: victim.email, password: 'wrong-password-123' },
        }),
      ).rejects.toThrow()
    }
    // Зөв нууц үгтэй ч түгжээтэй хэвээр.
    await expect(
      payload.login({ collection: 'users', data: { email: victim.email, password: PASSWORD } }),
    ).rejects.toThrow(/lock/i)
  })

  it('хүсэлтийг нийтийн API-аар үүсгэж, уншиж чадахгүй', async () => {
    await expect(
      payload.create({
        collection: 'inquiries',
        data: { name: 'A', email: 'a@test.local', intent: 'other', message: 'hi' },
        overrideAccess: false,
      }),
    ).rejects.toThrow()
    await expect(
      payload.find({ collection: 'inquiries', overrideAccess: false, user: editor }),
    ).rejects.toThrow()
    const asAdmin = await payload.find({
      collection: 'inquiries',
      overrideAccess: false,
      user: admin,
    })
    expect(asAdmin).toBeDefined()
  })

  it('https-ээс бусад холбоосыг (javascript:) татгалзана', async () => {
    await expect(
      payload.create({
        collection: 'projects',
        draft: true,
        data: { title: 'Link', slug: 'link', demoUrl: 'javascript:alert(1)' },
        overrideAccess: true,
      }),
    ).rejects.toThrow()
  })

  it('ангиллын текст дэвсгэр дээрээ 4.5:1-ээс бага тодролтой бол татгалзана', async () => {
    await expect(
      payload.create({
        collection: 'categories',
        data: { name: 'Бүдэг', slug: 'low-contrast', color: '#D9412B', background: '#F8E1DC' },
        overrideAccess: true,
      }),
    ).rejects.toThrow()
    const ok = await payload.create({
      collection: 'categories',
      data: {
        name: 'Тод',
        slug: 'good-contrast',
        color: '#D9412B',
        background: '#F8E1DC',
        textColor: '#A82E1B',
      },
      overrideAccess: true,
    })
    await payload.delete({ collection: 'categories', id: ok.id, overrideAccess: true })
  })

  it('зургаас бусад файлыг (HTML) хүлээж авахгүй', async () => {
    const data = Buffer.from('<script>alert(1)</script>')
    await expect(
      payload.create({
        collection: 'media',
        data: { alt: 'x' },
        file: { data, mimetype: 'text/html', name: 'x.html', size: data.length },
        overrideAccess: true,
      }),
    ).rejects.toThrow()
  })
})

describe('Анхны хэрэглэгч', () => {
  beforeAll(async () => {
    payload = await getTestPayload()
    await resetDb(payload)
  })

  it('хоосон DB-д зөвшөөрөлгүйгээр эхний admin үүсгэхгүй', async () => {
    await expect(
      payload.create({
        collection: 'users',
        data: { email: 'first@test.local', password: PASSWORD, roles: ['editor'] },
        overrideAccess: true,
      }),
    ).rejects.toThrow()
  })

  it('seed-ээр үүсгэсэн эхний хэрэглэгч admin болно', async () => {
    const first = await createUser(payload, 'first@test.local', ['editor'], { first: true })
    expect(first.roles).toEqual(['admin'])
    await resetDb(payload)
  })
})
