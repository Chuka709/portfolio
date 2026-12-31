import {
  BlockquoteFeature,
  BoldFeature,
  FixedToolbarFeature,
  HeadingFeature,
  InlineToolbarFeature,
  ItalicFeature,
  lexicalEditor,
  LinkFeature,
  OrderedListFeature,
  ParagraphFeature,
  UnorderedListFeature,
} from '@payloadcms/richtext-lexical'
import type { Block } from 'payload'

import { hrefField, linkGroup } from '@/fields/link'

import { blockSettings } from './settings'

const heading = (label = 'Гарчиг', required = true) =>
  ({ name: 'heading', label, type: 'text', localized: true, required, maxLength: 80 }) as const

export const HeroBlock: Block = {
  slug: 'hero',
  labels: { singular: 'Танилцуулга (hero)', plural: 'Танилцуулга' },
  interfaceName: 'HeroBlock',
  fields: [
    { name: 'eyebrow', label: 'Дээд мөр', type: 'text', localized: true, maxLength: 60 },
    {
      name: 'title',
      label: 'Гарчиг',
      type: 'textarea',
      localized: true,
      required: true,
      maxLength: 120,
      admin: {
        description:
          'Онцлох үгийг *од*-оор хүрээлбэл налуу үсгээр тодорно. Жишээ: систем, *ном* бүтээдэг.',
      },
    },
    { name: 'text', label: 'Тайлбар', type: 'textarea', localized: true, maxLength: 240 },
    linkGroup('primary', 'Үндсэн товч'),
    linkGroup('secondary', 'Хоёрдогч товч'),
    {
      name: 'availability',
      label: 'Төлөв (жишээ: Шинэ төсөлд нээлттэй)',
      type: 'text',
      localized: true,
      maxLength: 40,
    },
    {
      name: 'showProjectMap',
      label: 'Төслийн газрын зураг харуулах',
      type: 'checkbox',
      defaultValue: true,
      admin: { description: 'Зөвхөн нүүр хуудасны эхний блокт харагдана.' },
    },
    blockSettings,
  ],
}

export const PathsBlock: Block = {
  slug: 'paths',
  labels: { singular: 'Танд юу хэрэгтэй вэ', plural: 'Чиглүүлэх картууд' },
  interfaceName: 'PathsBlock',
  fields: [
    heading('Гарчиг', false),
    {
      name: 'items',
      label: 'Картууд',
      type: 'array',
      minRows: 1,
      maxRows: 3,
      required: true,
      fields: [
        {
          name: 'question',
          label: 'Асуулт',
          type: 'text',
          localized: true,
          required: true,
          maxLength: 60,
        },
        {
          name: 'label',
          label: 'Холбоосын текст',
          type: 'text',
          localized: true,
          required: true,
          maxLength: 40,
        },
        hrefField('href', 'Холбоос', true),
      ],
    },
    blockSettings,
  ],
}

export const FeaturedProjectsBlock: Block = {
  slug: 'featuredProjects',
  labels: { singular: 'Онцлох төслүүд', plural: 'Онцлох төслүүд' },
  interfaceName: 'FeaturedProjectsBlock',
  fields: [
    heading(),
    {
      name: 'source',
      label: 'Аль төслүүд',
      type: 'radio',
      defaultValue: 'featured',
      options: [
        { label: '«Нүүрэнд онцлох» тэмдэглэсэн', value: 'featured' },
        { label: 'Гараар сонгох', value: 'manual' },
      ],
    },
    {
      name: 'projects',
      label: 'Төслүүд',
      type: 'relationship',
      relationTo: 'projects',
      hasMany: true,
      maxRows: 3,
      admin: { condition: (_, sibling) => sibling?.source === 'manual' },
    },
    blockSettings,
  ],
}

export const ProjectIndexBlock: Block = {
  slug: 'projectIndex',
  labels: { singular: 'Төслийн жагсаалт', plural: 'Төслийн жагсаалт' },
  interfaceName: 'ProjectIndexBlock',
  fields: [
    heading(),
    {
      name: 'excludeFeatured',
      label: 'Онцлох төслийг хасах',
      type: 'checkbox',
      defaultValue: true,
    },
    linkGroup('link', 'Бүгдийг харах холбоос'),
    blockSettings,
  ],
}

export const NowBlock: Block = {
  slug: 'now',
  labels: { singular: 'Одоо юу хийж байна', plural: 'Одоо юу хийж байна' },
  interfaceName: 'NowBlock',
  fields: [
    heading(),
    {
      name: 'items',
      label: 'Мөрүүд',
      type: 'array',
      minRows: 1,
      maxRows: 5,
      required: true,
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'label',
              label: 'Юу',
              type: 'text',
              localized: true,
              required: true,
              maxLength: 40,
            },
            {
              name: 'text',
              label: 'Хаана явна',
              type: 'text',
              localized: true,
              required: true,
              maxLength: 80,
            },
          ],
        },
      ],
    },
    blockSettings,
  ],
}

export const LatestNotesBlock: Block = {
  slug: 'latestNotes',
  labels: { singular: 'Сүүлийн тэмдэглэл', plural: 'Сүүлийн тэмдэглэл' },
  interfaceName: 'LatestNotesBlock',
  fields: [
    heading(),
    { name: 'count', label: 'Хэдийг', type: 'number', defaultValue: 3, min: 1, max: 6 },
    blockSettings,
  ],
}

export const RichTextBlock: Block = {
  slug: 'richText',
  labels: { singular: 'Текст', plural: 'Текст' },
  interfaceName: 'RichTextBlock',
  fields: [
    {
      name: 'content',
      label: 'Агуулга',
      type: 'richText',
      localized: true,
      required: true,
      // Хэрэгтэй хэдэн формат л: зураг, код, embed, HTML оруулах боломжгүй (хурд, аюулгүй байдал).
      editor: lexicalEditor({
        features: [
          ParagraphFeature(),
          HeadingFeature({ enabledHeadingSizes: ['h2', 'h3'] }),
          BoldFeature(),
          ItalicFeature(),
          LinkFeature({ enabledCollections: ['pages', 'projects', 'posts'] }),
          UnorderedListFeature(),
          OrderedListFeature(),
          BlockquoteFeature(),
          FixedToolbarFeature(),
          InlineToolbarFeature(),
        ],
      }),
    },
    blockSettings,
  ],
}

export const CtaBlock: Block = {
  slug: 'cta',
  labels: { singular: 'Уриалга (CTA)', plural: 'Уриалга' },
  interfaceName: 'CtaBlock',
  fields: [
    heading(),
    { name: 'text', label: 'Тайлбар', type: 'textarea', localized: true, maxLength: 240 },
    linkGroup('link', 'Товч', true),
    blockSettings,
  ],
}

/** Татах файл (CV): хэл тус бүрт өөр PDF; тухайн хэлээр файлгүй бол блок харагдахгүй. */
export const DownloadBlock: Block = {
  slug: 'download',
  labels: { singular: 'Файл татах (CV)', plural: 'Файл татах' },
  interfaceName: 'DownloadBlock',
  fields: [
    heading('Гарчиг (заавал биш)', false),
    { name: 'text', label: 'Тайлбар', type: 'textarea', localized: true, maxLength: 240 },
    {
      name: 'file',
      label: 'PDF файл',
      type: 'upload',
      relationTo: 'documents',
      localized: true,
      admin: {
        description:
          'Монгол, англи хэлээр тус тусад нь сонгоно. Шинэчлэхдээ «Файл (PDF)»-ээс тухайн файлыг нээж шинэ PDF оруулахад товч шинэ файлыг татуулна.',
      },
    },
    {
      name: 'label',
      label: 'Товчны текст',
      type: 'text',
      localized: true,
      maxLength: 40,
      admin: { description: 'Хоосон бол «CV татах».' },
    },
    blockSettings,
  ],
}

export const FaqBlock: Block = {
  slug: 'faq',
  labels: { singular: 'Асуулт, хариулт', plural: 'Асуулт, хариулт' },
  interfaceName: 'FaqBlock',
  fields: [
    heading(),
    {
      name: 'items',
      label: 'Асуултууд',
      type: 'array',
      minRows: 1,
      maxRows: 12,
      required: true,
      fields: [
        {
          name: 'question',
          label: 'Асуулт',
          type: 'text',
          localized: true,
          required: true,
          maxLength: 120,
        },
        {
          name: 'answer',
          label: 'Хариулт',
          type: 'textarea',
          localized: true,
          required: true,
          maxLength: 600,
        },
      ],
    },
    blockSettings,
  ],
}

export const GalleryBlock: Block = {
  slug: 'gallery',
  labels: { singular: 'Зургийн цомог', plural: 'Зургийн цомог' },
  interfaceName: 'GalleryBlock',
  fields: [
    heading('Гарчиг', false),
    {
      name: 'images',
      label: 'Зургууд',
      type: 'array',
      minRows: 1,
      maxRows: 8,
      required: true,
      fields: [
        {
          name: 'image',
          label: 'Зураг',
          type: 'upload',
          relationTo: 'media',
          required: true,
          filterOptions: () => ({
            mimeType: { in: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'] },
          }),
        },
        { name: 'caption', label: 'Тайлбар', type: 'text', localized: true, maxLength: 120 },
      ],
    },
    blockSettings,
  ],
}

export const PAGE_BLOCKS: Block[] = [
  HeroBlock,
  PathsBlock,
  FeaturedProjectsBlock,
  ProjectIndexBlock,
  NowBlock,
  LatestNotesBlock,
  RichTextBlock,
  CtaBlock,
  DownloadBlock,
  FaqBlock,
  GalleryBlock,
]
