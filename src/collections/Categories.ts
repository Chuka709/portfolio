import type { CollectionConfig } from 'payload'

import { isAdmin } from '@/access'
import { slugField } from '@/fields/slug'
import { revalidateCollection, revalidateCollectionDelete } from '@/hooks/revalidate'

const HEX_RE = /^#[0-9A-Fa-f]{6}$/
const validateHex = (value: unknown) =>
  typeof value === 'string' && HEX_RE.test(value) ? true : 'Өнгийг #RRGGBB хэлбэрээр оруулна.'

export const Categories: CollectionConfig = {
  slug: 'categories',
  labels: { singular: 'Ангилал', plural: 'Ангилал' },
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'slug', 'order'], group: 'Контент' },
  access: {
    read: () => true,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  defaultSort: 'order',
  hooks: {
    afterChange: [revalidateCollection('categories')],
    afterDelete: [revalidateCollectionDelete('categories')],
  },
  fields: [
    { name: 'name', label: 'Нэр', type: 'text', required: true, localized: true, maxLength: 40 },
    slugField(),
    { name: 'color', label: 'Үндсэн өнгө', type: 'text', required: true, validate: validateHex },
    {
      name: 'background',
      label: 'Дэвсгэр өнгө',
      type: 'text',
      required: true,
      validate: validateHex,
    },
    {
      name: 'textColor',
      label: 'Текстийн өнгө',
      type: 'text',
      validate: (v: unknown) => (v ? validateHex(v) : true),
      admin: {
        description: 'Үндсэн өнгө текстэнд бүдэг бол (жишээ нь шар) бараан хувилбарыг энд.',
      },
    },
    {
      name: 'order',
      label: 'Дараалал',
      type: 'number',
      defaultValue: 0,
      admin: { position: 'sidebar' },
    },
  ],
}
