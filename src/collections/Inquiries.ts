import type { CollectionConfig } from 'payload'

import { isAdmin, isAdminField } from '@/access'

export const INQUIRY_INTENTS = [
  { label: 'Ажлын санал', value: 'job', hint: 'Баг, байгууллагад нэгдэх' },
  { label: 'Төсөл захиалах', value: 'project', hint: 'Вэб, систем, газрын зураг' },
  { label: 'Хамтран бүтээх', value: 'partner', hint: 'Бүтээгдэхүүн, түншлэл' },
  { label: 'Зүгээр мэндлэх', value: 'hi', hint: 'Асуулт, санал' },
] as const

/**
 * Холбоо барих маягтын хүсэлт. Нийтийн API-аар үүсгэхийг хаасан: зөвхөн «Холбоо барих»
 * хуудасны server action (шалгалт, honeypot, IP тутмын хязгаар) overrideAccess-аар бичнэ.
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
      options: INQUIRY_INTENTS.map(({ label, value }) => ({ label, value })),
    },
    { name: 'budget', label: 'Төсөв, хугацаа', type: 'text', maxLength: 120 },
    { name: 'message', label: 'Зурвас', type: 'textarea', required: true, maxLength: 2000 },
    {
      // IP-г шууд хадгалахгүй: PAYLOAD_SECRET-ээр HMAC хийсэн hash, зөвхөн давтамжийн хязгаарт.
      name: 'ipHash',
      type: 'text',
      index: true,
      maxLength: 64,
      access: { read: isAdminField, update: () => false },
      admin: { hidden: true },
    },
    {
      name: 'handled',
      label: 'Хариулсан',
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar' },
    },
  ],
}
