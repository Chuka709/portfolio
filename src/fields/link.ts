import type { FieldHook, GroupField, TextField } from 'payload'
import { ValidationError } from 'payload'

import { validateHttpsUrl } from './url'

/** Сайтын дотоод зам: /, /work, /work/nomada, /contact#form. Зай, //, \, .. хориотой. */
const INTERNAL_PATH = /^\/(?:[a-z0-9-]+(?:\/[a-z0-9-]+)*)?\/?(?:#[a-z0-9-]+)?$/

/** Товч, цэсний холбоос: дотоод зам эсвэл https:// (javascript:, data:, mailto: биш). */
export const validateLinkHref = (value: unknown): true | string => {
  if (value === undefined || value === null || value === '') return true
  if (typeof value !== 'string') return 'Холбоос буруу байна.'
  if (value.startsWith('/')) {
    return INTERNAL_PATH.test(value)
      ? true
      : 'Дотоод зам латин жижиг үсэг, тоо, зураастай байна. Жишээ: /work эсвэл /contact#form'
  }
  return validateHttpsUrl(value) === true
    ? true
    : 'Дотоод зам (/work) эсвэл https:// холбоос оруулна.'
}

/** Payload ноорогт validate алгасдаг тул hook-оор ноорогт ч шалгана. */
const enforceLink =
  (label: string): FieldHook =>
  ({ value, path, collection, global }) => {
    const result = validateLinkHref(value)
    if (result !== true) {
      throw new ValidationError({
        collection: collection?.slug,
        global: global?.slug,
        errors: [{ message: result, path: path.join('.'), label }],
      })
    }
    return value
  }

export const hrefField = (name: string, label: string, required = false): TextField => ({
  name,
  label,
  type: 'text',
  required,
  maxLength: 2048,
  admin: { description: 'Дотоод зам (/work) эсвэл https:// холбоос.' },
  validate: (value: unknown) => {
    if (required && !value) return 'Заавал бөглөнө.'
    return validateLinkHref(value)
  },
  hooks: { beforeChange: [enforceLink(label)] },
})

/** Товчны текст + холбоос. */
export const linkGroup = (name: string, label: string, required = false): GroupField => ({
  name,
  label,
  type: 'group',
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'label',
          label: 'Текст',
          type: 'text',
          localized: true,
          required,
          maxLength: 40,
        },
        hrefField('href', 'Холбоос', required),
      ],
    },
  ],
})
