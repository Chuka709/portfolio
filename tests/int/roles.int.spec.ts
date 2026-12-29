import type { Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import type { User } from '@/payload-types'

import { createUser, getTestPayload, resetDb } from './helpers'

let payload: Payload
let editor: User
let author: User
let viewer: User

const fails = (p: Promise<unknown>) =>
  p.then(
    () => false,
    () => true,
  )

describe('Үүрэг: зохиогч, үзэгч, товлосон нийтлэл', () => {
  beforeAll(async () => {
    payload = await getTestPayload()
    await resetDb(payload)
    await createUser(payload, 'admin@roles.local', ['admin'], { first: true })
    editor = await createUser(payload, 'editor@roles.local', ['editor'])
    author = await createUser(payload, 'author@roles.local', ['author'])
    viewer = await createUser(payload, 'viewer@roles.local', ['viewer'])
  })

  afterAll(async () => {
    await payload.delete({
      collection: 'payload-jobs',
      where: { id: { exists: true } },
      overrideAccess: true,
    })
    await resetDb(payload)
  })

  const draftPage = (slug: string, user: User) =>
    payload.create({
      collection: 'pages',
      draft: true,
      data: { title: slug, slug, _status: 'draft' },
      overrideAccess: false,
      user,
    })

  it('зохиогч ноорог бичиж, засна', async () => {
    const page = await draftPage('author-draft', author)
    const updated = await payload.update({
      collection: 'pages',
      id: page.id,
      draft: true,
      data: { title: 'Засварласан' },
      overrideAccess: false,
      user: author,
    })
    expect(updated.title).toBe('Засварласан')
  })

  it('зохиогч нийтлэх, ноорог бусаар өөрчлөх, устгах боломжгүй', async () => {
    expect(
      await fails(
        payload.create({
          collection: 'pages',
          data: { title: 'x', slug: 'author-pub', _status: 'published' },
          overrideAccess: false,
          user: author,
        }),
      ),
    ).toBe(true)

    const page = await draftPage('author-2', author)
    expect(
      await fails(
        payload.update({
          collection: 'pages',
          id: page.id,
          draft: true,
          data: { _status: 'published' },
          overrideAccess: false,
          user: author,
        }),
      ),
    ).toBe(true)
    expect(
      await fails(
        payload.update({
          collection: 'pages',
          id: page.id,
          data: { title: 'шууд' },
          overrideAccess: false,
          user: author,
        }),
      ),
    ).toBe(true)
    expect(
      await fails(
        payload.delete({ collection: 'pages', id: page.id, overrideAccess: false, user: author }),
      ),
    ).toBe(true)
  })

  it('редактор нийтэлнэ', async () => {
    const page = await draftPage('editor-pub', author)
    const published = await payload.update({
      collection: 'pages',
      id: page.id,
      data: { _status: 'published' },
      overrideAccess: false,
      user: editor,
    })
    expect(published._status).toBe('published')
  })

  it('үзэгч ноорог харна, юу ч өөрчлөхгүй', async () => {
    await draftPage('viewer-sees', author)
    const { docs } = await payload.find({
      collection: 'pages',
      draft: true,
      where: { slug: { equals: 'viewer-sees' } },
      overrideAccess: false,
      user: viewer,
    })
    expect(docs).toHaveLength(1)
    expect(await fails(draftPage('viewer-writes', viewer))).toBe(true)
    expect(
      await fails(
        payload.create({
          collection: 'media',
          data: { alt: 'x' },
          overrideAccess: false,
          user: viewer,
        } as never),
      ),
    ).toBe(true)
  })

  it('зохиогч, үзэгч брэнд, хэрэглэгч өөрчлөхгүй, хүсэлт харахгүй', async () => {
    for (const user of [author, viewer]) {
      expect(
        await fails(payload.updateGlobal({ slug: 'brand', data: {}, overrideAccess: false, user })),
      ).toBe(true)
      const { docs } = await payload.find({ collection: 'users', overrideAccess: false, user })
      expect(docs.map((d) => d.id)).toEqual([user.id])
      expect(
        await fails(payload.find({ collection: 'inquiries', overrideAccess: false, user })),
      ).toBe(true)
    }
  })

  it('товлосон нийтлэл товлосон хүний эрхээр ажиллана', async () => {
    const byEditor = await draftPage('scheduled-editor', author)
    const byAuthor = await draftPage('scheduled-author', author)
    const past = new Date(Date.now() - 60_000).toISOString()
    for (const [doc, user] of [
      [byEditor, editor],
      [byAuthor, author],
    ] as const) {
      await payload.jobs.queue({
        task: 'schedulePublish',
        waitUntil: new Date(past),
        input: {
          type: 'publish',
          doc: { relationTo: 'pages', value: doc.id },
          user: { relationTo: 'users', value: user.id },
        },
      })
    }
    await payload.jobs.run({ queue: 'default' })

    const get = (id: number) =>
      payload.findByID({ collection: 'pages', id, overrideAccess: true, draft: false })
    expect((await get(byEditor.id))._status).toBe('published')
    expect((await get(byAuthor.id))._status).toBe('draft')
  })
})
