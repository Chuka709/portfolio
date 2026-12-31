import { readFile } from 'node:fs/promises'
import path from 'node:path'

import type { Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { completeProject, createImage, getCategoryId, getTestPayload, resetDb } from './helpers'

let payload: Payload
let category: number
let cover: number
let screens: number[]

/** ValidationError-ийн талбар тус бүрийн мессежийг шалгана. */
async function rejectsWith(promise: Promise<unknown>, pattern: RegExp) {
  const error = await promise.then(
    () => null,
    (e: unknown) => e as { message: string; data?: unknown },
  )
  expect(error, 'алдаа гарах ёстой').not.toBeNull()
  expect(`${error!.message} ${JSON.stringify(error!.data ?? '')}`).toMatch(pattern)
}

const svgFile = (body: string, name = 'logo.svg') => {
  const data = Buffer.from(body, 'utf8')
  return { data, mimetype: 'image/svg+xml', name, size: data.length }
}

describe('Төсөл оруулах нэгдсэн загвар (сервер)', () => {
  beforeAll(async () => {
    payload = await getTestPayload()
    await resetDb(payload)
    category = await getCategoryId(payload)
    cover = await createImage(payload, 'cover', 1600, 1000)
    screens = await Promise.all(['a', 'b', 'c'].map((alt) => createImage(payload, alt, 2880, 1800)))
  })

  afterAll(async () => {
    await resetDb(payload)
  })

  it('бүрэн төсөл нийтлэгдэнэ', async () => {
    const doc = await payload.create({
      collection: 'projects',
      data: completeProject(category, cover, screens, { slug: 'full' }),
      overrideAccess: true,
    })
    expect(doc._status).toBe('published')
  })

  it('дутуу төсөл ноорог болж хадгалагдана', async () => {
    const doc = await payload.create({
      collection: 'projects',
      draft: true,
      data: { title: 'Ноорог', slug: 'noorog-1', _status: 'draft' },
      overrideAccess: true,
    })
    expect(doc._status).toBe('draft')
  })

  it('буруу харьцаатай cover-тэй бол нийтлэхгүй', async () => {
    const wide = await createImage(payload, 'wide', 1920, 1080)
    await rejectsWith(
      payload.create({
        collection: 'projects',
        data: completeProject(category, wide, screens, { slug: 'wide' }),
        overrideAccess: true,
      }),
      /Нүүр зураг: харьцаа 16:10/,
    )
  })

  it('жижиг desktop дэлгэцтэй бол нийтлэхгүй', async () => {
    const small = await createImage(payload, 'small', 1440, 900)
    await rejectsWith(
      payload.create({
        collection: 'projects',
        data: completeProject(category, cover, [...screens.slice(0, 2), small], { slug: 'small' }),
        overrideAccess: true,
      }),
      /2880×1800/,
    )
  })

  it('ноороггүйгээр API-аар шууд нийтлэх гэвэл ч шалгана', async () => {
    const draft = await payload.create({
      collection: 'projects',
      draft: true,
      data: { title: 'Хагас', slug: 'hagas', _status: 'draft', category },
      overrideAccess: true,
    })
    await rejectsWith(
      payload.update({
        collection: 'projects',
        id: draft.id,
        data: { _status: 'published' },
        overrideAccess: true,
      }),
      /Миний үүрэг дутуу/,
    )
  })

  it('англи хувилбар эхэлсэн ч товч тайлбаргүй бол нийтлэхгүй', async () => {
    const doc = await payload.create({
      collection: 'projects',
      draft: true,
      data: completeProject(category, cover, screens, { slug: 'en-gap', _status: 'draft' }),
      overrideAccess: true,
    })
    await payload.update({
      collection: 'projects',
      id: doc.id,
      locale: 'en',
      draft: true,
      data: { title: 'Nomada EN', _status: 'draft' },
      overrideAccess: true,
    })
    await rejectsWith(
      payload.update({
        collection: 'projects',
        id: doc.id,
        data: { _status: 'published' },
        overrideAccess: true,
      }),
      /Англи хувилбар/,
    )

    await payload.update({
      collection: 'projects',
      id: doc.id,
      locale: 'en',
      draft: true,
      data: { summary: 'GPS tracking platform', _status: 'draft' },
      overrideAccess: true,
    })
    const published = await payload.update({
      collection: 'projects',
      id: doc.id,
      data: { _status: 'published' },
      overrideAccess: true,
    })
    expect(published._status).toBe('published')
  })

  it('«Англиар нийтлэх» сонгосон ч англи нэр, товчгүй бол нийтлэхгүй', async () => {
    await rejectsWith(
      payload.create({
        collection: 'projects',
        data: completeProject(category, cover, screens, { slug: 'en-flag', publishEn: true }),
        overrideAccess: true,
      }),
      /Англиар нийтлэх/,
    )
    const doc = await payload.create({
      collection: 'projects',
      data: completeProject(category, cover, screens, { slug: 'en-flag' }),
      overrideAccess: true,
    })
    expect(doc.publishEn).toBe(false)
    await payload.update({
      collection: 'projects',
      id: doc.id,
      locale: 'en',
      data: completeProject(category, cover, screens, {
        slug: 'en-flag',
        title: 'Flag EN',
        summary: 'Published in English',
        publishEn: true,
      }),
      overrideAccess: true,
    })
    const en = await payload.find({
      collection: 'projects',
      locale: 'en',
      fallbackLocale: false,
      where: { slug: { equals: 'en-flag' }, _status: { equals: 'published' }, publishEn: { equals: true } },
      overrideAccess: false,
      depth: 0,
    })
    expect(en.docs[0]?.title).toBe('Flag EN')
  })

  it('нийтэлсэн төслийн англи хувилбарыг засахад монгол хувилбар хөндөгдөхгүй', async () => {
    const doc = await payload.create({
      collection: 'projects',
      data: completeProject(category, cover, screens, { slug: 'en-keep' }),
      overrideAccess: true,
    })
    await payload.update({
      collection: 'projects',
      id: doc.id,
      locale: 'en',
      data: completeProject(category, cover, screens, {
        slug: 'en-keep',
        title: 'Nomada EN',
        summary: 'GPS tracking platform',
      }),
      overrideAccess: true,
    })
    const all = (await payload.findByID({
      collection: 'projects',
      id: doc.id,
      locale: 'all',
      depth: 0,
      overrideAccess: true,
    })) as unknown as { title: Record<string, string>; summary: Record<string, string> }
    expect(all.title).toMatchObject({ mn: 'Nomada', en: 'Nomada EN' })
    expect(all.summary).toMatchObject({ mn: 'GPS хяналтын платформ', en: 'GPS tracking platform' })
  })

  it('SVG лого цэвэрлэгдэж хадгалагдана', async () => {
    const doc = await payload.create({
      collection: 'media',
      data: { alt: 'Лого' },
      file: svgFile(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" onload="alert(1)"><script>alert(1)</script><rect width="512" height="512" fill="#2348E8"/></svg>',
      ),
      overrideAccess: true,
    })
    expect(doc.mimeType).toBe('image/svg+xml')
    const stored = await readFile(path.resolve(process.cwd(), 'media', doc.filename!), 'utf8')
    expect(stored).not.toMatch(/script|onload|alert/)
    expect(stored).toContain('<rect width="512" height="512" fill="#2348E8">')
  })

  it('DOCTYPE-тэй SVG-г татгалзана', async () => {
    await rejectsWith(
      payload.create({
        collection: 'media',
        data: { alt: 'Муу' },
        file: svgFile(
          '<!DOCTYPE svg [<!ENTITY x SYSTEM "file:///etc/passwd">]><svg xmlns="http://www.w3.org/2000/svg">&x;</svg>',
        ),
        overrideAccess: true,
      }),
      /DOCTYPE/,
    )
  })

  it('SVG-г cover-т сонговол нийтлэхгүй', async () => {
    const svg = await payload.create({
      collection: 'media',
      data: { alt: 'svg cover' },
      file: svgFile(
        '<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000"><rect width="1600" height="1000"/></svg>',
        'cover.svg',
      ),
      overrideAccess: true,
    })
    await expect(
      payload.create({
        collection: 'projects',
        data: completeProject(category, svg.id, screens, { slug: 'svg-cover' }),
        overrideAccess: true,
      }),
    ).rejects.toThrow()
  })
})
