import type { CollectionConfig } from 'payload'

import { isAdmin } from '@/access'

/**
 * Холбоо барих маягтын хүсэлт. Нийтийн API-аар үүсгэхийг хаасан:
 * 4-р шатанд сервер талын action (zod, rate limit, Turnstile) overrideAccess-аар бичнэ.
 */
export const Inquiries: CollectionConfig = {
  slug: 'inquiries',
  labels: { singular: 'Хүсэлт', plural: 'Хүсэлтүүд' },
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['name', 'email', 'intent', 'createdAt'],
    group: 'Хүсэлт',
  },
  access: {
    create: () => false,
    read: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [
    { name: 'name', label: 'Нэр', type: 'text', required: true, maxLength: 80 },
    { name: 'email', label: 'Имэйл', type: 'email', required: true },
    {
      name: 'intent',
      label: 'Зорилго',
      type: 'select',
      required: true,
      options: [
        { label: 'Төсөл захиалах', value: 'project' },
        { label: 'Ажлын санал', value: 'job' },
        { label: 'Бусад', value: 'other' },
      ],
    },
    { name: 'budget', label: 'Төсөв', type: 'text', maxLength: 60 },
    { name: 'message', label: 'Зурвас', type: 'textarea', required: true, maxLength: 2000 },
    {
      name: 'handled',
      label: 'Хариулсан',
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar' },
    },
  ],
}
