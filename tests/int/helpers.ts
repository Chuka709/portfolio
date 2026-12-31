import config from '@payload-config'
import { getPayload, type Payload } from 'payload'

import type { User } from '@/payload-types'

export async function getTestPayload(): Promise<Payload> {
  return getPayload({ config })
}

export const PASSWORD = 'correct-horse-battery-1'

export async function resetDb(payload: Payload) {
  for (const collection of [
    'payload-jobs',
    'pages',
    'projects',
    'posts',
    'inquiries',
    'media',
    'documents',
    'users',
  ] as const) {
    await payload.delete({ collection, where: { id: { exists: true } }, overrideAccess: true })
  }
}

export async function createUser(
  payload: Payload,
  email: string,
  roles: User['roles'],
  { first = false }: { first?: boolean } = {},
): Promise<User> {
  return payload.create({
    collection: 'users',
    data: { email, password: PASSWORD, roles },
    overrideAccess: true,
    context: first ? { allowFirstUser: true } : undefined,
  })
}

export async function getCategoryId(payload: Payload): Promise<number> {
  const existing = await payload.find({ collection: 'categories', limit: 1, overrideAccess: true })
  if (existing.docs[0]) return existing.docs[0].id
  const doc = await payload.create({
    collection: 'categories',
    data: { name: 'Систем', slug: 'system', color: '#2348E8', background: '#E3E8FD' },
    overrideAccess: true,
  })
  return doc.id
}

/** Жижиг хүчинтэй PDF (CV-ийн туршилтад). */
export function pdfFile(name = 'cv.pdf', padding = 0) {
  const data = Buffer.concat([
    Buffer.from('%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n', 'latin1'),
    Buffer.alloc(padding, 32),
    Buffer.from(
      '2 0 obj<</Type/Pages/Kids[]/Count 0>>endobj\nxref\n0 1\n0000000000 65535 f \ntrailer<</Size 1/Root 1 0 R>>\nstartxref\n0\n%%EOF\n',
      'latin1',
    ),
  ])
  return { data, mimetype: 'application/pdf', name, size: data.length }
}

/** Тухайн хэмжээтэй нэг өнгийн JPEG (жижиг, хурдан). */
export async function imageFile(name: string, width: number, height: number) {
  const { default: sharp } = await import('sharp')
  const data = await sharp({ create: { width, height, channels: 3, background: '#2348E8' } })
    .jpeg({ quality: 50 })
    .toBuffer()
  return { data, mimetype: 'image/jpeg', name, size: data.length }
}

export async function createImage(
  payload: Payload,
  alt: string,
  width: number,
  height: number,
): Promise<number> {
  const doc = await payload.create({
    collection: 'media',
    data: { alt },
    file: await imageFile(`${alt}.jpg`, width, height),
    overrideAccess: true,
  })
  return doc.id
}

/** Нэгдсэн загварын 14 зүйл бүгд бөглөгдсөн төсөл (зургийг дуудагч өгнө). */
export function completeProject(
  category: number,
  cover: number,
  screens: number[],
  overrides: Record<string, unknown> = {},
) {
  return {
    title: 'Nomada',
    slug: 'nomada',
    _status: 'published' as const,
    category,
    status: 'in-development' as const,
    summary: 'GPS хяналтын платформ',
    periodStart: '2026-01-01T00:00:00.000Z',
    role: 'Бүрэн стек',
    stack: [{ label: 'Next.js' }],
    cover,
    desktopScreens: screens,
    problem: 'Асуудал',
    solution: 'Шийдэл',
    features: [
      { title: 'A', text: 'a' },
      { title: 'B', text: 'b' },
      { title: 'C', text: 'c' },
    ],
    ...overrides,
  }
}
