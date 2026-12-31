import type { Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { createUser, getTestPayload, pdfFile, resetDb } from './helpers'

let payload: Payload

const fail = (p: Promise<unknown>) =>
  p.then(
    () => null,
    (e: unknown) => e as { message: string; status?: number },
  )

describe('Татах файл (PDF, CV)', () => {
  beforeAll(async () => {
    payload = await getTestPayload()
    await resetDb(payload)
  })

  afterAll(async () => {
    await resetDb(payload)
  })

  it('PDF хүлээж авна, нийтэд уншигдана', async () => {
    const doc = await payload.create({
      collection: 'documents',
      data: { title: 'CV' },
      file: pdfFile(),
      overrideAccess: true,
    })
    expect(doc.mimeType).toBe('application/pdf')
    const pub = await payload.findByID({ collection: 'documents', id: doc.id, overrideAccess: false })
    expect(pub.url).toMatch(/\/api\/documents\/file\/cv(-\d+)?\.pdf$/)
  })

  it('нэр нь .pdf ч агуулга нь PDF биш бол татгалзана', async () => {
    const data = Buffer.from('<html><script>alert(1)</script></html>')
    const err = await fail(
      payload.create({
        collection: 'documents',
        data: { title: 'Хуурамч' },
        file: { data, mimetype: 'application/pdf', name: 'cv.pdf', size: data.length },
        overrideAccess: true,
      }),
    )
    expect(err?.message).toMatch(/Зөвхөн PDF|Invalid file type|not allowed/)
  })

  it('5 MB-аас том PDF-ийг татгалзана', async () => {
    const err = await fail(
      payload.create({
        collection: 'documents',
        data: { title: 'Том' },
        file: pdfFile('big.pdf', 5 * 1024 * 1024),
        overrideAccess: true,
      }),
    )
    expect(err?.message).toMatch(/5 MB/)
  })

  it('зохиогч болон нэвтрээгүй хүн PDF оруулж чадахгүй, редактор чадна', async () => {
    await createUser(payload, 'admin-doc@example.com', ['admin'], { first: true })
    const author = await createUser(payload, 'author-doc@example.com', ['author'])
    const editor = await createUser(payload, 'editor-doc@example.com', ['editor'])
    const create = (user?: typeof author) =>
      payload.create({
        collection: 'documents',
        data: { title: 'CV' },
        file: pdfFile(),
        overrideAccess: false,
        user,
      })
    expect(await fail(create())).not.toBeNull()
    expect(await fail(create(author))).not.toBeNull()
    expect((await create(editor)).id).toBeTruthy()
  })
})
