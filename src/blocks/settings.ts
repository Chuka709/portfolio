import type { Field } from 'payload'

/** Блок бүрийн нийтлэг тохиргоо (админы засварлагчийн баруун самбар). */
export const ANIMATIONS = [
  { label: 'Бүтэн', value: 'full' },
  { label: 'Зөөлөн', value: 'soft' },
  { label: 'Унтраах', value: 'off' },
] as const

/** Дэвсгэр зөвхөн токеноос: CMS-ээс дурын өнгө оруулахгүй. */
export const BACKGROUNDS = [
  { label: 'Хуудасны дэвсгэр', value: 'bg' },
  { label: 'Хэсгийн дэвсгэр', value: 'surface' },
  { label: 'Бараан тууз', value: 'band' },
] as const

export type BlockAnimation = (typeof ANIMATIONS)[number]['value']
export type BlockBackground = (typeof BACKGROUNDS)[number]['value']

export const blockSettings: Field = {
  name: 'settings',
  label: 'Тохиргоо',
  type: 'group',
  admin: { hideGutter: true },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'animation',
          label: 'Анимэшн',
          type: 'select',
          defaultValue: 'full',
          required: true,
          options: ANIMATIONS.map(({ label, value }) => ({ label, value })),
          admin: {
            description:
              'Бүтэн: гарч ирэх хөдөлгөөн. Зөөлөн: зөвхөн бүдгэрнэ. «Хөдөлгөөн багасгах»-тай хүнд үргэлж хөдөлгөөнгүй.',
          },
        },
        {
          name: 'background',
          label: 'Дэвсгэр өнгө',
          type: 'select',
          defaultValue: 'bg',
          required: true,
          options: BACKGROUNDS.map(({ label, value }) => ({ label, value })),
        },
        {
          name: 'hideOnMobile',
          label: 'Утсан дээр нуух',
          type: 'checkbox',
          defaultValue: false,
        },
      ],
    },
  ],
}
