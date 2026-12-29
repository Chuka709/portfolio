import type { CollectionConfig } from 'payload'

import { isAdmin } from '@/access'
import { contrastRatio } from '@/lib/contrast'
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
      // Шошгоны текст (энэ өнгө, эс бөгөөс үндсэн өнгө) дэвсгэр дээрээ уншигдахуйц байх ёстой.
      validate: (v: unknown, { siblingData }: { siblingData: Record<string, unknown> }) => {
        if (v) {
          const hex = validateHex(v)
          if (hex !== true) return hex
        }
        const text = (v || siblingData?.color) as unknown
        const bg = siblingData?.background as unknown
        if (validateHex(text) !== true || validateHex(bg) !== true) return true
        const ratio = contrastRatio(text as string, bg as string)
        return ratio >= 4.5
          ? true
          : `Текст дэвсгэртэйгээ ${ratio.toFixed(2)}:1 тодролтой (≥ 4.5:1 байх ёстой). Бараан текстийн өнгө оруулна уу.`
      },
      admin: {
        description:
          'Үндсэн өнгө дэвсгэр дээрээ бүдэг бол (4.5:1-ээс бага) бараан хувилбарыг энд оруулна.',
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
