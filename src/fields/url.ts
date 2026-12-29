import type { FieldHook, TextField } from 'payload'
import { ValidationError } from 'payload'

/** Зөвхөн https:// холбоос зөвшөөрнө (javascript:, data: гэх мэтийг хаана). */
export const validateHttpsUrl = (value: unknown): true | string => {
  if (value === undefined || value === null || value === '') return true
  if (typeof value !== 'string') return 'Холбоос буруу байна.'
  try {
    const url = new URL(value)
    if (url.protocol !== 'https:') return 'Зөвхөн https:// холбоос оруулна.'
    return true
  } catch {
    return 'Холбоос буруу байна. Жишээ: https://example.com'
  }
}

/**
 * Payload ноорог хадгалахад validate-ийг алгасдаг тул hook-оор ноорогт ч шалгана.
 */
const enforceHttps =
  (label: string): FieldHook =>
  ({ value, path, collection, global }) => {
    const result = validateHttpsUrl(value)
    if (result !== true) {
      throw new ValidationError({
        collection: collection?.slug,
        global: global?.slug,
        errors: [{ message: result, path: path.join('.'), label }],
      })
    }
    return value
  }

export const httpsUrlField = (name: string, label: string, required = false): TextField => ({
  name,
  label,
  type: 'text',
  required,
  maxLength: 2048,
  validate: (value: unknown) => {
    if (required && !value) return 'Заавал бөглөнө.'
    return validateHttpsUrl(value)
  },
  hooks: { beforeChange: [enforceHttps(label)] },
})
