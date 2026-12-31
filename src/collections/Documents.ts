import { readFile } from 'node:fs/promises'

import type { CollectionBeforeOperationHook, CollectionConfig } from 'payload'
import { APIError } from 'payload'

import { isPublisher } from '@/access'
import { revalidateCollection, revalidateCollectionDelete } from '@/hooks/revalidate'

/** CV зэрэг татах файл: зөвхөн PDF, 5 MB хүртэл. */
export const PDF_MAX_BYTES = 5 * 1024 * 1024

const PDF_MAGIC = Buffer.from('%PDF-', 'latin1')

/**
 * Өргөтгөл, MIME-д найдахгүй: файлын эхний байтууд «%PDF-» биш бол татгалзана, хэмжээг шалгана.
 * (Нэр нь .pdf боловч HTML, скрипт агуулсан файлыг нийтийн сайтаас тараахгүй.)
 */
const checkPdf: CollectionBeforeOperationHook = async ({ args, operation, req }) => {
  if (operation !== 'create' && operation !== 'update') return args
  const file = req.file
  if (!file) return args
  const data =
    file.data && file.data.length > 0
      ? file.data
      : file.tempFilePath
        ? await readFile(file.tempFilePath)
        : null
  if (!data || data.length < PDF_MAGIC.length || !data.subarray(0, 5).equals(PDF_MAGIC)) {
    throw new APIError('Зөвхөн PDF файл оруулна.', 400, undefined, true)
  }
  if (data.length > PDF_MAX_BYTES) {
    throw new APIError('PDF 5 MB-аас ихгүй байна.', 400, undefined, true)
  }
  req.file = { ...file, mimetype: 'application/pdf' }
  return args
}

export const Documents: CollectionConfig = {
  slug: 'documents',
  labels: { singular: 'Файл (PDF)', plural: 'Файл (PDF)' },
  admin: {
    group: 'Контент',
    description:
      'Татах PDF (CV г.м.). Нийтэд нээлттэй тул хувийн мэдээлэл (гэрийн хаяг, регистр) оруулахгүй, PDF-ийн «Properties»-оос зохиогчийн нэмэлт мэдээллийг шалгана.',
    defaultColumns: ['filename', 'title', 'filesize', 'updatedAt'],
  },
  hooks: {
    beforeOperation: [checkPdf],
    // Татах блок нь хуудсанд байдаг: файл солигдоход хуудсуудыг шинэчилнэ.
    afterChange: [revalidateCollection('pages')],
    afterDelete: [revalidateCollectionDelete('pages')],
  },
  access: {
    // Татах товч нийтийн хуудсанд байгаа тул унших нь нээлттэй; оруулах, солих нь редактор, админ.
    read: () => true,
    create: isPublisher,
    update: isPublisher,
    delete: isPublisher,
  },
  fields: [
    {
      name: 'title',
      label: 'Нэр (админд)',
      type: 'text',
      required: true,
      maxLength: 80,
    },
  ],
  upload: {
    mimeTypes: ['application/pdf'],
  },
}
