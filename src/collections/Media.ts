import type { CollectionConfig } from 'payload'

import { isStaff } from '@/access'

/**
 * Зургийн хэмжээ нэгдсэн загварын дагуу. Нэг удаа үүсгээд Storage-д хадгална.
 * SVG-г одоохондоо хүлээж авахгүй: цэвэрлэгч (sanitizer) 3-р шатанд нэмэгдэнэ.
 */
export const IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif']
export const VIDEO_MIME_TYPES = ['video/mp4', 'video/webm']

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Зураг, видео', plural: 'Зураг, видео' },
  admin: { group: 'Контент' },
  access: {
    // Нийтийн сайтад зураг харагдах ёстой; бичих эрх зөвхөн ажилтанд.
    read: () => true,
    create: isStaff,
    update: isStaff,
    delete: isStaff,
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
    mimeTypes: [...IMAGE_MIME_TYPES, ...VIDEO_MIME_TYPES],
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
