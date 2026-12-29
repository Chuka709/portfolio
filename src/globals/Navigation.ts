import type { Field, GlobalConfig } from 'payload'

import { isAdmin } from '@/access'
import { hrefField } from '@/fields/link'
import { revalidateGlobal } from '@/hooks/revalidate'

const items = (name: string, label: string, maxRows: number): Field => ({
  name,
  label,
  type: 'array',
  maxRows,
  admin: { description: 'Мөрийг чирж эрэмбэлнэ.' },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'label',
          label: 'Нэр',
          type: 'text',
          localized: true,
          required: true,
          maxLength: 30,
        },
        hrefField('href', 'Холбоос', true),
      ],
    },
  ],
})

export const Navigation: GlobalConfig = {
  slug: 'navigation',
  label: 'Цэс',
  admin: {
    group: 'Тохиргоо',
    description: 'Хоосон бол кодын анхдагч цэс (Төслүүд, Миний тухай, Тэмдэглэл, Холбоо барих).',
  },
  access: { read: () => true, update: isAdmin },
  hooks: { afterChange: [revalidateGlobal('navigation')] },
  fields: [
    items('header', 'Header-ийн цэс', 6),
    {
      name: 'headerCta',
      label: 'Header-ийн товч',
      type: 'group',
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'label', label: 'Текст', type: 'text', localized: true, maxLength: 30 },
            hrefField('href', 'Холбоос'),
          ],
        },
      ],
    },
    items('footer', 'Footer-ийн холбоос', 10),
  ],
}
