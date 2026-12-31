import type { GroupField } from 'payload'

import { RASTER_MIME_TYPES } from '@/lib/projectTemplate'

/** Хуудас бүрийн SEO. Хоосон бол «Брэнд ба SEO»-ийн анхдагч утга хэрэглэгдэнэ. */
export const seoGroup = (): GroupField => ({
  name: 'seo',
  label: 'SEO',
  type: 'group',
  fields: [
    {
      name: 'title',
      label: 'SEO гарчиг (60 хүртэл)',
      type: 'text',
      localized: true,
      maxLength: 60,
    },
    {
      name: 'description',
      label: 'SEO тайлбар (155 хүртэл)',
      type: 'textarea',
      localized: true,
      maxLength: 155,
    },
    {
      name: 'ogImage',
      label: 'Хуваалцах зураг (1200×630)',
      type: 'upload',
      relationTo: 'media',
      filterOptions: () => ({ mimeType: { in: [...RASTER_MIME_TYPES] } }),
      admin: { description: 'Хоосон бол нэр, лого, өнгөтэй зураг автоматаар үүснэ.' },
    },
    {
      name: 'noindex',
      label: 'Хайлтад харуулахгүй (noindex)',
      type: 'checkbox',
      defaultValue: false,
    },
  ],
})
