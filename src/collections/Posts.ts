import type { CollectionConfig } from 'payload'

import { authorsSaveDraftsOnly, isPublisher, isStaff, isWriter, publishedOrStaff } from '@/access'
import { slugField } from '@/fields/slug'
import { publishEnField } from '@/fields/publishEn'
import { revalidateCollection, revalidateCollectionDelete } from '@/hooks/revalidate'

export const Posts: CollectionConfig = {
  slug: 'posts',
  labels: { singular: 'Тэмдэглэл', plural: 'Тэмдэглэл' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'publishedAt', '_status', 'publishEn'],
    group: 'Контент',
    components: {
      edit: { PublishButton: '/components/admin/RolePublishButton#RolePublishButton' },
    },
  },
  access: {
    read: publishedOrStaff,
    create: isWriter,
    update: isWriter,
    delete: isPublisher,
    readVersions: isStaff,
  },
  versions: { drafts: { autosave: { interval: 2000 }, schedulePublish: true }, maxPerDoc: 30 },
  defaultSort: '-publishedAt',
  hooks: {
    beforeOperation: [authorsSaveDraftsOnly],
    afterChange: [
      revalidateCollection('posts', (doc) =>
        typeof doc.slug === 'string' ? `/notes/${doc.slug}` : undefined,
      ),
    ],
    afterDelete: [revalidateCollectionDelete('posts')],
  },
  fields: [
    publishEnField('гарчиг'),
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
