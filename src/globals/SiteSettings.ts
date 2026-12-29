import type { GlobalConfig } from 'payload'

import { isAdmin } from '@/access'
import { httpsUrlField } from '@/fields/url'
import { revalidateGlobal } from '@/hooks/revalidate'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Сайтын тохиргоо',
  admin: { group: 'Тохиргоо' },
  access: {
    read: () => true,
    update: isAdmin,
  },
  hooks: { afterChange: [revalidateGlobal('site-settings')] },
  fields: [
    {
      name: 'siteName',
      label: 'Сайтын нэр',
      type: 'text',
      required: true,
      localized: true,
      defaultValue: 'Chuka',
      maxLength: 60,
    },
    { name: 'tagline', label: 'Уриа', type: 'text', localized: true, maxLength: 140 },
    { name: 'email', label: 'Холбоо барих имэйл', type: 'email' },
    {
      name: 'socials',
      label: 'Сошиал холбоос',
      type: 'array',
      maxRows: 8,
      fields: [
        { name: 'label', label: 'Нэр', type: 'text', required: true, maxLength: 30 },
        httpsUrlField('url', 'Холбоос', true),
      ],
    },
  ],
}
