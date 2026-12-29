import type { CollectionConfig } from 'payload'

import { isStaff, publishedOrStaff } from '@/access'
import { slugField } from '@/fields/slug'
import { revalidateCollection, revalidateCollectionDelete } from '@/hooks/revalidate'

export const Posts: CollectionConfig = {
  slug: 'posts',
  labels: { singular: 'Тэмдэглэл', plural: 'Тэмдэглэл' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'publishedAt', '_status'],
    group: 'Контент',
  },
  access: {
    read: publishedOrStaff,
    create: isStaff,
    update: isStaff,
    delete: isStaff,
    readVersions: isStaff,
  },
  versions: { drafts: { autosave: { interval: 2000 } }, maxPerDoc: 30 },
  defaultSort: '-publishedAt',
  hooks: {
    afterChange: [
      revalidateCollection('posts', (doc) =>
        typeof doc.slug === 'string' ? `/notes/${doc.slug}` : undefined,
      ),
    ],
    afterDelete: [revalidateCollectionDelete('posts')],
  },
  fields: [
    {
      name: 'title',
      label: 'Гарчиг',
      type: 'text',
      required: true,
      localized: true,
      maxLength: 100,
    },
    { name: 'excerpt', label: 'Товч', type: 'textarea', localized: true, maxLength: 200 },
    { name: 'cover', label: 'Нүүр зураг', type: 'upload', relationTo: 'media' },
    { name: 'content', label: 'Агуулга', type: 'richText', localized: true },
    slugField(),
    {
      name: 'publishedAt',
      label: 'Нийтэлсэн огноо',
      type: 'date',
      index: true,
      admin: { position: 'sidebar' },
    },
  ],
}
