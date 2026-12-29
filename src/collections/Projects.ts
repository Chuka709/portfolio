import type { CollectionBeforeValidateHook, CollectionConfig } from 'payload'
import { APIError } from 'payload'

import { isStaff, publishedOrStaff } from '@/access'
import { slugField } from '@/fields/slug'
import { httpsUrlField } from '@/fields/url'
import { revalidateCollection, revalidateCollectionDelete } from '@/hooks/revalidate'

export const PROJECT_STATUSES = [
  { label: 'Санаа', value: 'idea' },
  { label: 'Хөгжүүлэлтэд', value: 'in-development' },
  { label: 'Прототип', value: 'prototype' },
  { label: 'Ашиглалтад', value: 'in-use' },
  { label: 'Нийтлэгдэж байна', value: 'publishing' },
  { label: 'Түр зогссон', value: 'paused' },
  { label: 'Архив', value: 'archived' },
] as const

const MAX_FEATURED = 3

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
    defaultColumns: ['title', 'category', 'status', 'featured', '_status', 'updatedAt'],
    group: 'Контент',
    description: 'Одтой (*) талбарууд бүрэн бол нийтэлж болно. Ноорог хадгалахад заавал биш.',
  },
  access: {
    read: publishedOrStaff,
    create: isStaff,
    update: isStaff,
    delete: isStaff,
    readVersions: isStaff,
  },
  versions: {
    drafts: { autosave: { interval: 2000 }, schedulePublish: false },
    maxPerDoc: 30,
  },
  defaultSort: 'order',
  hooks: {
    beforeValidate: [limitFeatured],
    afterChange: [
      revalidateCollection('projects', (doc) =>
        typeof doc.slug === 'string' ? `/projects/${doc.slug}` : undefined,
      ),
    ],
    afterDelete: [revalidateCollectionDelete('projects')],
  },
  fields: [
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
              options: PROJECT_STATUSES.map((s) => ({ ...s })),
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
              required: true,
            },
            {
              name: 'desktopScreens',
              label: 'Desktop дэлгэц (16:10, 2880×1800) *',
              type: 'upload',
              relationTo: 'media',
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
            },
            {
              name: 'ogImage',
              label: 'Хуваалцах зураг (1200×630)',
              type: 'upload',
              relationTo: 'media',
            },
            {
              name: 'mobileScreens',
              label: 'Утасны дэлгэц (1170×2532)',
              type: 'upload',
              relationTo: 'media',
              hasMany: true,
              maxRows: 4,
            },
            { name: 'logo', label: 'Лого, дүрс (512×512)', type: 'upload', relationTo: 'media' },
            {
              name: 'video',
              label: 'Богино видео (≤15 сек, ≤8 MB)',
              type: 'upload',
              relationTo: 'media',
            },
            {
              name: 'architectureImage',
              label: 'Архитектурын зураг',
              type: 'upload',
              relationTo: 'media',
            },
            {
              name: 'categoryExtras',
              label: 'Ангиллын нэмэлт зураг',
              type: 'upload',
              relationTo: 'media',
              hasMany: true,
              maxRows: 6,
            },
          ],
        },
        {
          label: '3. Кейсийн агуулга',
          fields: [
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
              admin: { description: 'Зөвхөн бодит, шалгасан тоо. Хоосон бол сайтад харагдахгүй.' },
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
