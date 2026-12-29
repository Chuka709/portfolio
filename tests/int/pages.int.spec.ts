import type { Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import type { User } from '@/payload-types'

import { createUser, getTestPayload, resetDb } from './helpers'

let payload: Payload
let editor: User

async function message(promise: Promise<unknown>): Promise<string> {
  try {
    await promise
    return ''
  } catch (e) {
    const err = e as { message: string; data?: unknown }
    return `${err.message} ${JSON.stringify(err.data ?? '')}`
  }
}

describe('Хуудас, брэнд, цэс', () => {
  beforeAll(async () => {
    payload = await getTestPayload()
    await resetDb(payload)
    await payload.delete({
      collection: 'pages',
      where: { id: { exists: true } },
      overrideAccess: true,
    })
    await createUser(payload, 'admin@pages.local', ['admin'], { first: true })
    editor = await createUser(payload, 'editor@pages.local', ['editor'])
  })

  afterAll(async () => {
    await payload.delete({
      collection: 'pages',
      where: { id: { exists: true } },
      overrideAccess: true,
    })
    // Дараагийн build, HTTP тест анхдагч өнгөтэй байхаар бүгдийг цэвэрлэнэ.
    await payload.updateGlobal({
      slug: 'brand',
      data: {
        colors: {
          bg: null,
          surface: null,
          card: null,
          ink: null,
          muted: null,
          focus: null,
          danger: null,
        },
      },
      overrideAccess: true,
    })
    await payload.updateGlobal({
      slug: 'navigation',
      data: { header: [], footer: [] },
      overrideAccess: true,
    })
    await resetDb(payload)
  })

  it('редактор блоктой хуудас нийтэлнэ, нэвтрээгүй хүн ноорогийг харахгүй', async () => {
    const page = await payload.create({
      collection: 'pages',
      data: {
        title: 'Нүүр',
        slug: 'home',
        _status: 'published',
        layout: [
          {
            blockType: 'hero',
            title: 'Систем, *ном* бүтээдэг',
            primary: { label: 'Төслүүд', href: '/work' },
            settings: { animation: 'full', background: 'bg' },
          },
          {
            blockType: 'now',
            heading: 'Одоо',
            items: [{ label: 'Nomada', text: 'MVP' }],
            settings: { animation: 'soft', background: 'surface' },
          },
        ],
      },
      overrideAccess: false,
      user: editor,
    })
    expect(page.layout?.length).toBe(2)

    await payload.update({
      collection: 'pages',
      id: page.id,
      draft: true,
      data: { title: 'Нүүр (ноорог)' },
      overrideAccess: false,
      user: editor,
    })
    const publicView = await payload.findByID({
      collection: 'pages',
      id: page.id,
      overrideAccess: false,
    })
    expect(publicView.title).toBe('Нүүр')
  })

  it('системийн замтай давхцах slug-аар нийтлэхгүй', async () => {
    const msg = await message(
      payload.create({
        collection: 'pages',
        data: { title: 'Админ', slug: 'admin', _status: 'published' },
        overrideAccess: true,
      }),
    )
    expect(msg).toMatch(/системийн зам/)
  })

  it('товчны javascript: холбоосыг ноорогт ч хадгалахгүй', async () => {
    const msg = await message(
      payload.create({
        collection: 'pages',
        draft: true,
        data: {
          title: 'Муу',
          slug: 'muu',
          _status: 'draft',
          layout: [
            {
              blockType: 'cta',
              heading: 'x',
              link: { label: 'Дар', href: 'javascript:alert(1)' },
            },
          ] as never,
        },
        overrideAccess: true,
      }),
    )
    expect(msg).toMatch(/Дотоод зам/)
  })

  it('20-оос олон блок хүлээж авахгүй', async () => {
    const layout = Array.from({ length: 21 }, () => ({
      blockType: 'now' as const,
      heading: 'x',
      items: [{ label: 'a', text: 'b' }],
    }))
    const msg = await message(
      payload.create({
        collection: 'pages',
        data: { title: 'Урт', slug: 'urt', _status: 'published', layout: layout as never },
        overrideAccess: true,
      }),
    )
    expect(msg).not.toBe('')
  })

  it('брэндийн бүдэг өнгийг хадгалахгүй, зөвийг хадгална', async () => {
    const bad = await message(
      payload.updateGlobal({
        slug: 'brand',
        data: { colors: { ink: '#b0b0b0' } },
        overrideAccess: true,
      }),
    )
    expect(bad).toMatch(/4\.5:1/)
    const ok = await payload.updateGlobal({
      slug: 'brand',
      data: { colors: { focus: '#1a3399' } },
      overrideAccess: true,
    })
    expect(ok.colors?.focus).toBe('#1a3399')
  })

  it('редактор брэнд, цэсийг өөрчилж чадахгүй', async () => {
    const msg = await message(
      payload.updateGlobal({
        slug: 'brand',
        data: { colors: { focus: '#000000' } },
        overrideAccess: false,
        user: editor,
      }),
    )
    expect(msg).not.toBe('')
  })

  it('цэсэнд javascript: холбоос оруулахгүй', async () => {
    const msg = await message(
      payload.updateGlobal({
        slug: 'navigation',
        data: { header: [{ label: 'X', href: 'javascript:alert(1)' }] },
        overrideAccess: true,
      }),
    )
    expect(msg).toMatch(/Дотоод зам|https/)
  })
})
