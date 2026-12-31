import type { CollectionConfig } from 'payload'

import { authorsSaveDraftsOnly, isPublisher, isStaff, isWriter, publishedOrStaff } from '@/access'
import { PAGE_BLOCKS } from '@/blocks'
import { seoGroup } from '@/fields/seo'
import { slugField } from '@/fields/slug'
import { publishEnField } from '@/fields/publishEn'
import { revalidateCollection, revalidateCollectionDelete } from '@/hooks/revalidate'
import { pagePath, previewPath } from '@/lib/pagePaths'

/** Кодоор хийсэн хуудас, системийн замтай давхцахгүй. */
export const RESERVED_SLUGS = [
  'admin',
  'api',
  'preview',
  'work',
  'projects',
  'notes',
  'contact',
  'en',
  'sitemap',
  'robots',
  'design-system',
  'next',
  'static',
  'healthz',
  'search-index',
  'og',
] as const

const LIVE_PREVIEW_BREAKPOINTS = [
  { label: 'Desktop', name: 'desktop', width: 1440, height: 900 },
  { label: 'Таблет', name: 'tablet', width: 834, height: 1112 },
  { label: 'Утас', name: 'mobile', width: 390, height: 844 },
]

export const Pages: CollectionConfig = {
  slug: 'pages',
  labels: { singular: 'Хуудас', plural: 'Хуудсууд' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', '_status', 'publishEn', 'updatedAt'],
    group: 'Контент',
    description: 'Блокоор угсардаг хуудас. «home» холбоостой хуудас нүүр хуудас болно.',
    livePreview: {
      url: ({ data, locale }) => previewPath('pages', data?.slug, locale?.code),
      breakpoints: LIVE_PREVIEW_BREAKPOINTS,
    },
    preview: (doc, { locale }) => previewPath('pages', doc?.slug, locale),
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
  versions: {
    drafts: { autosave: { interval: 1500 }, schedulePublish: true },
    maxPerDoc: 30,
  },
  hooks: {
    beforeOperation: [authorsSaveDraftsOnly],
    afterChange: [
      revalidateCollection('pages', (doc) =>
        typeof doc.slug === 'string' ? pagePath(doc.slug) : undefined,
      ),
    ],
    afterDelete: [revalidateCollectionDelete('pages')],
  },
  fields: [
    publishEnField('нэр'),
    {
      name: 'title',
      label: 'Нэр',
      type: 'text',
      required: true,
      localized: true,
      maxLength: 80,
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Блокууд',
          fields: [
            {
              name: 'layout',
              label: 'Блокууд',
              type: 'blocks',
              blocks: PAGE_BLOCKS,
              maxRows: 20,
              admin: { initCollapsed: true },
            },
          ],
        },
        { label: 'SEO', fields: [seoGroup()] },
      ],
    },
    slugField(RESERVED_SLUGS),
  ],
}
