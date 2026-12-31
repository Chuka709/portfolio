import type { GlobalConfig, TextFieldSingleValidation } from 'payload'

import { isAdmin } from '@/access'
import { revalidateGlobal } from '@/hooks/revalidate'
import { BRAND_COLORS, type BrandColors, brandContrastErrors, type BrandKey } from '@/lib/brand'
import { RASTER_MIME_TYPES, SVG_MIME_TYPE } from '@/lib/projectTemplate'

const HEX_RE = /^#[0-9A-Fa-f]{6}$/

/** Өнгө бүрийг бусадтайгаа хамт шалгана: 4.5:1 (фокус 3:1)-ээс доош бол хадгалахгүй. */
const colorValidate =
  (key: BrandKey): TextFieldSingleValidation =>
  (value, { siblingData }) => {
    if (value && !HEX_RE.test(value)) return 'Өнгийг #RRGGBB хэлбэрээр оруулна.'
    const errors = brandContrastErrors(siblingData as BrandColors)
    const mine = errors.filter((e) => e.key === key)
    // Дэвсгэр өнгө сольж текст бүдэгрэх тохиолдолд дэвсгэр талбар дээр ч харуулна.
    const asBg = errors.filter((e) => e.message.includes(`«${labelOf(key)}»`))
    const all = [...mine, ...asBg]
    return all.length ? all.map((e) => e.message).join(' ') : true
  }

const labelOf = (key: BrandKey) => BRAND_COLORS.find((c) => c.key === key)!.label

export const Brand: GlobalConfig = {
  slug: 'brand',
  label: 'Брэнд ба SEO',
  admin: {
    group: 'Тохиргоо',
    description:
      'Өнгө нь цайвар горимд үйлчилнэ; бараан горимын хувилбарыг сайт тодролыг хангаж автоматаар гаргана. Хоосон бол анхдагч өнгө.',
  },
  access: { read: () => true, update: isAdmin },
  hooks: { afterChange: [revalidateGlobal('brand')] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Өнгө ба лого',
          fields: [
            {
              name: 'colors',
              label: 'Өнгөний токен',
              type: 'group',
              admin: {
                description:
                  'Хадгалахад тодрол шалгана: текст 4.5:1, фокус 3:1-ээс доош бол хадгалахгүй. Үсгийн хэв тогтмол (Playfair, Manrope).',
              },
              fields: BRAND_COLORS.map((c) => ({
                name: c.key,
                label: `${c.label} (анхдагч ${c.fallback.toUpperCase()})`,
                type: 'text' as const,
                maxLength: 7,
                validate: colorValidate(c.key),
                admin: { placeholder: c.fallback.toUpperCase() },
              })),
            },
            {
              name: 'logo',
              label: 'Лого (SVG эсвэл 512×512)',
              type: 'upload',
              relationTo: 'media',
              filterOptions: () => ({ mimeType: { in: [SVG_MIME_TYPE, ...RASTER_MIME_TYPES] } }),
            },
          ],
        },
        {
          label: 'SEO',
          fields: [
            {
              name: 'seo',
              type: 'group',
              label: 'Сайтын анхдагч SEO',
              fields: [
                {
                  name: 'title',
                  label: 'Гарчиг (title, 60 хүртэл)',
                  type: 'text',
                  localized: true,
                  maxLength: 60,
                },
                {
                  name: 'description',
                  label: 'Тайлбар (description, 155 хүртэл)',
                  type: 'textarea',
                  localized: true,
                  maxLength: 155,
                },
                {
                  name: 'ogImage',
                  label: 'Соц сүлжээний зураг (1200×630)',
                  type: 'upload',
                  relationTo: 'media',
                  filterOptions: () => ({ mimeType: { in: [...RASTER_MIME_TYPES] } }),
                  admin: {
                    description:
                      'Хуудас бүр өөрийн нэртэй зургийг автоматаар авдаг. Энэ зураг зөвхөн тусгай зураггүй хуудсанд (жишээ нь 404) гарна.',
                  },
                },
                {
                  name: 'noindex',
                  label: 'Сайтыг хайлтад харуулахгүй (noindex)',
                  type: 'checkbox',
                  defaultValue: true,
                  admin: { description: 'Нээлт хүртэл асаалттай байлгана.' },
                },
              ],
            },
          ],
        },
      ],
    },
  ],
}
