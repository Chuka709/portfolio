import { readFile } from 'node:fs/promises'

import type { CollectionBeforeOperationHook, CollectionConfig } from 'payload'
import { APIError } from 'payload'

import { isPublisher, isWriter } from '@/access'
import { RASTER_MIME_TYPES, SVG_MIME_TYPE, VIDEO_MIME_TYPES } from '@/lib/projectTemplate'
import { sanitizeSvg, SvgSanitizeError } from '@/lib/svgSanitize'

/**
 * Зургийн хэмжээ нэгдсэн загварын дагуу. Нэг удаа үүсгээд Storage-д хадгална.
 * SVG (лого, архитектурын зураг) нь хадгалахаас өмнө allowlist цэвэрлэгчээр дахин бүтээгдэнэ.
 */
export const IMAGE_MIME_TYPES = [...RASTER_MIME_TYPES]
export { VIDEO_MIME_TYPES }

const looksLikeSvg = (file: { mimetype?: string; name?: string }) =>
  file.mimetype === SVG_MIME_TYPE || /\.svgz?$/i.test(file.name ?? '')

/**
 * SVG-г Payload-ийн шалгалт, хадгалалтаас өмнө цэвэрлэнэ: эх файл биш, цэвэрлэсэн
 * хувилбар л Storage-д орно. svgz (шахсан) хүлээж авахгүй.
 */
const sanitizeSvgUpload: CollectionBeforeOperationHook = async ({ args, operation, req }) => {
  if (operation !== 'create' && operation !== 'update') return args
  const file = req.file
  if (!file || !looksLikeSvg(file)) return args
  if (/\.svgz$/i.test(file.name ?? '')) {
    throw new APIError('Шахсан SVG (.svgz) хүлээж авахгүй.', 400, undefined, true)
  }
  const data =
    file.data && file.data.length > 0
      ? file.data
      : file.tempFilePath
        ? await readFile(file.tempFilePath)
        : null
  if (!data) return args
  try {
    const clean = Buffer.from(sanitizeSvg(data), 'utf8')
    req.file = {
      ...file,
      data: clean,
      size: clean.length,
      mimetype: SVG_MIME_TYPE,
      tempFilePath: undefined,
    }
  } catch (e) {
    const message = e instanceof SvgSanitizeError ? e.message : 'SVG-ийг уншиж чадсангүй.'
    throw new APIError(message, 400, undefined, true)
  }
  return args
}

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Зураг, видео', plural: 'Зураг, видео' },
  admin: { group: 'Контент' },
  hooks: { beforeOperation: [sanitizeSvgUpload] },
  access: {
    // Нийтийн сайтад зураг харагдах ёстой; бичих эрх зөвхөн ажилтанд.
    read: () => true,
    create: isWriter,
    update: isWriter,
    delete: isPublisher,
  },
  fields: [
    {
      name: 'alt',
      label: 'Тайлбар (alt)',
      type: 'text',
      required: true,
      localized: true,
      maxLength: 200,
      admin: { description: 'Зураг дээр юу харагдаж байгааг нэг өгүүлбэрээр.' },
    },
  ],
  upload: {
    mimeTypes: [...IMAGE_MIME_TYPES, SVG_MIME_TYPE, ...VIDEO_MIME_TYPES],
    focalPoint: true,
    crop: true,
    formatOptions: { format: 'webp', options: { quality: 82 } },
    imageSizes: [
      {
        name: 'thumb',
        width: 480,
        height: 300,
        position: 'centre',
        formatOptions: { format: 'webp', options: { quality: 78 } },
      },
      {
        name: 'card',
        width: 1200,
        height: 900,
        position: 'centre',
        formatOptions: { format: 'avif', options: { quality: 60 } },
      },
      {
        name: 'cover',
        width: 1600,
        height: 1000,
        position: 'centre',
        formatOptions: { format: 'avif', options: { quality: 60 } },
      },
      {
        name: 'og',
        width: 1200,
        height: 630,
        position: 'centre',
        formatOptions: { format: 'webp', options: { quality: 82 } },
      },
      {
        name: 'screen',
        width: 1440,
        withoutEnlargement: true,
        formatOptions: { format: 'avif', options: { quality: 62 } },
      },
    ],
    adminThumbnail: 'thumb',
  },
}
