import type { Field } from 'payload'

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export const slugField = (reserved: readonly string[] = []): Field => ({
  name: 'slug',
  type: 'text',
  required: true,
  unique: true,
  index: true,
  maxLength: 80,
  label: 'Холбоос (slug)',
  admin: {
    position: 'sidebar',
    description: 'Латин жижиг үсэг, тоо, зураас. Жишээ: nomada',
  },
  validate: (value: unknown) => {
    if (typeof value !== 'string' || !SLUG_RE.test(value)) {
      return 'Латин жижиг үсэг, тоо, зураас (-) л байна. / Use a-z, 0-9 and dashes only.'
    }
    if (reserved.includes(value)) return `«${value}» нь системийн зам тул өөр нэр сонгоно.`
    return true
  },
})
