import config from '@payload-config'
import { getPayload, type Payload } from 'payload'

import type { User } from '@/payload-types'

export async function getTestPayload(): Promise<Payload> {
  return getPayload({ config })
}

export const PASSWORD = 'correct-horse-battery-1'

export async function resetDb(payload: Payload) {
  for (const collection of ['projects', 'posts', 'inquiries', 'media', 'users'] as const) {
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
