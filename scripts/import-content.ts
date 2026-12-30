/**
 * Анхны агуулга: 9 төсөл ба «Миний тухай» хуудсыг НООРОГ болгон оруулна (scripts/content/).
 * Ажиллуулах: pnpm import:content (эсвэл GitHub Actions → «Анхны агуулга»).
 * Давтан ажиллуулахад аюулгүй: ижил slug байвал алгасна, юу ч нийтлэхгүй, устгахгүй.
 */
import config from '@payload-config'
import { getPayload } from 'payload'

import { importInitialContent } from './content/import'

const payload = await getPayload({ config })
const { created, skipped } = await importInitialContent(payload)
for (const c of created) payload.logger.info(`Ноорог нэмэв: ${c}`)
for (const s of skipped) payload.logger.info(`Аль хэдийн байгаа тул алгасав: ${s}`)
payload.logger.info(`Нийт: ${created.length} нэмэв, ${skipped.length} алгасав.`)
process.exit(0)
