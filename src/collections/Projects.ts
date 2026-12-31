import type { CollectionBeforeValidateHook, CollectionConfig } from 'payload'
import { APIError } from 'payload'

import { authorsSaveDraftsOnly, isPublisher, isStaff, isWriter, publishedOrStaff } from '@/access'
import { slugField } from '@/fields/slug'
import { publishEnField } from '@/fields/publishEn'
import { httpsUrlField } from '@/fields/url'
import { enforceProjectTemplate } from '@/hooks/enforceProjectTemplate'
import { revalidateCollection, revalidateCollectionDelete } from '@/hooks/revalidate'
import { PROJECT_STATUSES } from '@/lib/projectStatus'
import {
  type MediaKind,
  RASTER_MIME_TYPES,
  SVG_MIME_TYPE,
  VIDEO_MIME_TYPES,
} from '@/lib/projectTemplate'

export { PROJECT_STATUSES } from '@/lib/projectStatus'

const MAX_FEATURED = 3

/** Медиа сонгогчид зөвхөн тухайн талбарт тохирох төрлийг харуулна. */
const mediaOfKind = (...kinds: MediaKind[]) => {
  const types: string[] = []
  if (kinds.includes('raster')) types.push(...RASTER_MIME_TYPES)
  if (kinds.includes('svg')) types.push(SVG_MIME_TYPE)
  if (kinds.includes('video')) types.push(...VIDEO_MIME_TYPES)
  return () => ({ mimeType: { in: types } })
}

/** Нүүрэнд онцлох төсөл нийтдээ 3-аас хэтрэхгүй. */
const limitFeatured: CollectionBeforeValidateHook = async ({ data, originalDoc, req }) => {
  if (!data?.featured || originalDoc?.featured) return data
  const { totalDocs } = await req.payload.count({
    collection: 'projects',
    where: { featured: { equals: true } },
    overrideAccess: true,
    req,
  })
  if (totalDocs >= MAX_FEATURED) {
    throw new APIError(
      `Нүүрэнд онцлох төсөл ${MAX_FEATURED}-аас олон байж болохгүй.`,
      400,
      undefined,
      true,
    )
  }
  return data
}

export const Projects: CollectionConfig = {
  slug: 'projects',
  labels: { singular: 'Төсөл', plural: 'Төслүүд' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'status', 'featured', '_status', 'publishEn', 'updatedAt'],
    group: 'Контент',
    description:
      'Нэгдсэн загварын 14 зүйл (*) бүрэн, зураг бүр зөв хэмжээтэй бол нийтэлж болно. Ноорог хадгалахад заавал биш.',
    components: {
      edit: { PublishButton: '/components/admin/ProjectPublishButton#ProjectPublishButton' },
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
    drafts: { autosave: { interval: 2000 }, schedulePublish: true },
    maxPerDoc: 30,
  },
  defaultSort: 'order',
  hooks: {
    beforeOperation: [authorsSaveDraftsOnly],
    beforeValidate: [limitFeatured],
    beforeChange: [enforceProjectTemplate],
    afterChange: [
      revalidateCollection('projects', (doc) =>
        typeof doc.slug === 'string' ? `/work/${doc.slug}` : undefined,
      ),
    ],
    afterDelete: [revalidateCollectionDelete('projects')],
  },
  fields: [
    publishEnField('нэр, товч тайлбар'),
    {
      type: 'tabs',
      tabs: [
        {
          label: '1. Үндсэн мэдээлэл',
          fields: [
            {
              name: 'title',
              label: 'Нэр *',
              type: 'text',
              required: true,
              localized: true,
              maxLength: 60,
            },
            {
              name: 'category',
              label: 'Ангилал *',
              type: 'relationship',
              relationTo: 'categories',
              required: true,
              index: true,
            },
            {
              name: 'status',
              label: 'Төлөв *',
              type: 'select',
              // Payload-ийн ноорог/нийтлэлийн _status enum-тай нэр давхцахаас сэргийлнэ.
              enumName: 'enum_projects_project_status',
              required: true,
              index: true,
              options: PROJECT_STATUSES.map(({ label, value }) => ({ label, value })),
            },
            {
              name: 'summary',
              label: 'Товч тайлбар *',
              type: 'textarea',
              required: true,
              localized: true,
              maxLength: 140,
              admin: { description: 'Нэг өгүүлбэр; картад гарна.' },
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'periodStart',
                  label: 'Эхэлсэн *',
                  type: 'date',
                  required: true,
                  admin: { date: { pickerAppearance: 'monthOnly', displayFormat: 'yyyy.MM' } },
                },
                {
                  name: 'periodEnd',
                  label: 'Дууссан',
                  type: 'date',
                  admin: {
                    date: { pickerAppearance: 'monthOnly', displayFormat: 'yyyy.MM' },
                    description: 'Хоосон бол «одоо» гэж харагдана.',
                  },
                },
              ],
            },
            {
              name: 'role',
              label: 'Миний үүрэг *',
              type: 'text',
              required: true,
              localized: true,
              maxLength: 120,
            },
            {
              name: 'stack',
              label: 'Стек *',
              type: 'array',
              required: true,
              minRows: 1,
              maxRows: 8,
              admin: { description: '8 хүртэл; эхний 3 нь картад гарна.' },
              fields: [
                { name: 'label', label: 'Нэр', type: 'text', required: true, maxLength: 32 },
              ],
            },
          ],
        },
        {
          label: '2. Зургууд',
          fields: [
            {
              name: 'cover',
              label: 'Нүүр зураг (16:10, 1600×1000) *',
              type: 'upload',
              relationTo: 'media',
              filterOptions: mediaOfKind('raster'),
              required: true,
            },
            {
              name: 'desktopScreens',
              label: 'Desktop дэлгэц (16:10, 2880×1800) *',
              type: 'upload',
              relationTo: 'media',
              filterOptions: mediaOfKind('raster'),
              hasMany: true,
              required: true,
              minRows: 3,
              maxRows: 6,
            },
            {
              name: 'cardImage',
              label: 'Карт (4:3, 1200×900)',
              type: 'upload',
              relationTo: 'media',
              filterOptions: mediaOfKind('raster'),
            },
            {
              name: 'ogImage',
              label: 'Хуваалцах зураг (1200×630)',
              type: 'upload',
              relationTo: 'media',
              filterOptions: mediaOfKind('raster'),
              admin: {
                description: 'Хоосон бол төслийн нэр, ангилал, логотой зураг автоматаар үүснэ.',
              },
            },
            {
              name: 'mobileScreens',
              label: 'Утасны дэлгэц (1170×2532)',
              type: 'upload',
              relationTo: 'media',
              filterOptions: mediaOfKind('raster'),
              hasMany: true,
              maxRows: 4,
            },
            {
              name: 'logo',
              label: 'Лого, дүрс (SVG эсвэл 512×512)',
              type: 'upload',
              relationTo: 'media',
              filterOptions: mediaOfKind('svg', 'raster'),
            },
            {
              name: 'video',
              label: 'Богино видео (≤15 сек, ≤8 MB)',
              type: 'upload',
              relationTo: 'media',
              filterOptions: mediaOfKind('video'),
            },
            {
              name: 'architectureImage',
              label: 'Архитектурын зураг (SVG)',
              type: 'upload',
              relationTo: 'media',
              filterOptions: mediaOfKind('svg', 'raster'),
            },
            {
              name: 'categoryExtras',
              label: 'Ангиллын нэмэлт зураг',
              type: 'upload',
              relationTo: 'media',
              filterOptions: mediaOfKind('raster', 'video'),
              hasMany: true,
              maxRows: 6,
            },
          ],
        },
        {
          label: '3. Кейсийн агуулга',
          fields: [
            {
              name: 'brief',
              label: 'Кейсийн товч',
              type: 'group',
              admin: {
                description:
                  'Гарчгийн доорх гурван мөр. Бөглөсөн мөр л харагдана; бүгд хоосон бол жагсаалт гарахгүй.',
              },
              fields: [
                {
                  name: 'audience',
                  label: 'Хэнд',
                  type: 'text',
                  localized: true,
                  maxLength: 120,
                  admin: { placeholder: 'Тээврийн компани, флотын менежер' },
                },
                {
                  name: 'solved',
                  label: 'Юу шийдсэн',
                  type: 'text',
                  localized: true,
                  maxLength: 160,
                  admin: { placeholder: 'Гол асуудал нэг өгүүлбэрээр' },
                },
                {
                  name: 'myPart',
                  label: 'Миний хэсэг',
                  type: 'text',
                  localized: true,
                  maxLength: 120,
                  admin: { placeholder: 'Архитектур, бүрэн стек' },
                },
              ],
            },
            {
              name: 'problem',
              label: 'Асуудал *',
              type: 'textarea',
              required: true,
              localized: true,
              maxLength: 600,
            },
            {
              name: 'solution',
              label: 'Шийдэл *',
              type: 'textarea',
              required: true,
              localized: true,
              maxLength: 600,
            },
            {
              name: 'features',
              label: 'Гол боломжууд *',
              type: 'array',
              required: true,
              minRows: 3,
              maxRows: 6,
              fields: [
                {
                  name: 'title',
                  label: 'Гарчиг',
                  type: 'text',
                  required: true,
                  localized: true,
                  maxLength: 60,
                },
                {
                  name: 'text',
                  label: 'Тайлбар',
                  type: 'textarea',
                  required: true,
                  localized: true,
                  maxLength: 240,
                },
              ],
            },
            {
              name: 'architecture',
              label: 'Архитектур',
              type: 'textarea',
              localized: true,
              maxLength: 800,
            },
            {
              name: 'results',
              label: 'Үр дүн',
              type: 'array',
              maxRows: 3,
              admin: {
                description:
                  'Зөвхөн бодит, шалгасан тоо, эх сурвалжтай нь. Эхнийх нь карт, жагсаалтад гарна. Хоосон бол харагдахгүй.',
              },
              fields: [
                { name: 'value', label: 'Тоо', type: 'text', required: true, maxLength: 20 },
                {
                  name: 'label',
                  label: 'Тайлбар',
                  type: 'text',
                  required: true,
                  localized: true,
                  maxLength: 80,
                },
                {
                  name: 'source',
                  label: 'Эх сурвалж',
                  type: 'text',
                  maxLength: 120,
                  admin: { placeholder: 'Google Play, 2026.12' },
                },
              ],
            },
            {
              name: 'lessons',
              label: 'Сургамж',
              type: 'textarea',
              localized: true,
              maxLength: 600,
            },
            {
              name: 'collaborators',
              label: 'Хамтрагчид',
              type: 'array',
              admin: { description: 'Зөвшөөрсөн хүмүүсийг л оруулна.' },
              fields: [
                { name: 'name', label: 'Нэр', type: 'text', required: true, maxLength: 80 },
                { name: 'role', label: 'Үүрэг', type: 'text', localized: true, maxLength: 80 },
              ],
            },
          ],
        },
        {
          label: '4. Холбоос ба SEO',
          fields: [
            httpsUrlField('demoUrl', 'Демо холбоос'),
            httpsUrlField('codeUrl', 'Код (GitHub)'),
            {
              name: 'otherLinks',
              label: 'Бусад холбоос',
              type: 'array',
              maxRows: 6,
              fields: [
                { name: 'label', label: 'Нэр', type: 'text', required: true, maxLength: 40 },
                httpsUrlField('url', 'Холбоос', true),
              ],
            },
            {
              name: 'seo',
              label: 'SEO',
              type: 'group',
              fields: [
                {
                  name: 'title',
                  label: 'SEO гарчиг',
                  type: 'text',
                  localized: true,
                  maxLength: 60,
                },
                {
                  name: 'description',
                  label: 'SEO тайлбар',
                  type: 'textarea',
                  localized: true,
                  maxLength: 155,
                },
              ],
            },
            {
              name: 'relatedPosts',
              label: 'Холбоотой тэмдэглэл',
              type: 'relationship',
              relationTo: 'posts',
              hasMany: true,
              maxRows: 6,
            },
          ],
        },
      ],
    },
    slugField(),
    {
      name: 'completeness',
      type: 'ui',
      admin: {
        position: 'sidebar',
        components: { Field: '/components/admin/ProjectCompleteness#ProjectCompleteness' },
      },
    },
    {
      name: 'featured',
      label: 'Нүүрэнд онцлох',
      type: 'checkbox',
      defaultValue: false,
      index: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'order',
      label: 'Дараалал',
      type: 'number',
      defaultValue: 0,
      index: true,
      admin: { position: 'sidebar' },
    },
  ],
}
