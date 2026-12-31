import type { CollectionBeforeChangeHook, PayloadRequest } from 'payload'
import { ValidationError } from 'payload'

import {
  mediaIdsOf,
  type MediaInfo,
  projectCompleteness,
  type ProjectLike,
  secondaryLocaleGaps,
} from '@/lib/projectTemplate'

const DEFAULT_LOCALE = 'mn'
const SECONDARY_LOCALES = ['en'] as const

/**
 * Local API-д `req` дамжуулахад Payload `req.locale`-ийг тухайн хэлээр сольдог. Энэ hook-ын
 * дараа хадгалалт тэр хэлээр хийгдэх тул (англи засвар монголыг дарах) хэлийг буцааж тавина.
 */
async function keepLocale<T>(req: PayloadRequest, fn: () => Promise<T>): Promise<T> {
  const { locale, fallbackLocale } = req
  try {
    return await fn()
  } finally {
    req.locale = locale
    req.fallbackLocale = fallbackLocale
  }
}

async function loadMedia(req: PayloadRequest, ids: (number | string)[], locale: string) {
  const map = new Map<number | string, MediaInfo>()
  if (ids.length === 0) return map
  const { docs } = await keepLocale(req, () =>
    req.payload.find({
      collection: 'media',
      where: { id: { in: ids } },
      limit: ids.length,
      depth: 0,
      locale: locale as 'mn',
      fallbackLocale: false,
      overrideAccess: true,
      select: { alt: true, mimeType: true, width: true, height: true, filesize: true },
      req,
    }),
  )
  for (const d of docs) map.set(d.id, d as MediaInfo)
  return map
}

async function loadLocale(
  req: PayloadRequest,
  id: number | string,
  locale: string,
): Promise<ProjectLike | null> {
  try {
    return (await keepLocale(req, () =>
      req.payload.findByID({
        collection: 'projects',
        id,
        locale: locale as 'mn',
        fallbackLocale: false,
        draft: true,
        depth: 0,
        overrideAccess: true,
        req,
      }),
    )) as unknown as ProjectLike
  } catch {
    return null
  }
}

/**
 * Нийтлэхийн өмнө «Төсөл оруулах нэгдсэн загвар»-ыг сервер дээр шалгана: монгол хувилбарын
 * 14 зүйл, зургийн харьцаа/хэмжээ/төрөл, alt, англи хувилбар эхэлсэн бол нэр ба товч тайлбар.
 * Админы товчийг тойрч API-аар шууд нийтлэх оролдлогыг ч хаана. Ноорогт ажиллахгүй
 * (autosave бүрт алдаа гаргахгүйн тулд); ноорог дээр админы самбар дутууг харуулна.
 */
export const enforceProjectTemplate: CollectionBeforeChangeHook = async ({
  data,
  originalDoc,
  req,
  collection,
}) => {
  if (data?._status !== 'published') return data

  const locale =
    typeof req.locale === 'string' && req.locale !== 'all' ? req.locale : DEFAULT_LOCALE
  const id = (originalDoc as { id?: number | string } | undefined)?.id

  // Монгол хувилбар: тухайн хүсэлт монголоор бол data, эс бөгөөс хадгалсан монгол хувилбар.
  let primary: ProjectLike = data
  if (locale !== DEFAULT_LOCALE) {
    const stored = id === undefined ? null : await loadLocale(req, id, DEFAULT_LOCALE)
    // Хэлгүй талбар (зураг, ангилал г.м.) шинэ data-аас; хэлтэй текст монгол хувилбараас.
    primary = { ...data, ...pickLocalized(stored ?? {}) }
  }

  const media = await loadMedia(req, mediaIdsOf(primary), DEFAULT_LOCALE)
  const result = projectCompleteness(primary, media)

  const errors: { path: string; message: string }[] = []
  for (const item of result.items) {
    if (!item.done) {
      errors.push({
        path: item.path,
        message: `${item.label} дутуу${item.hint ? ` (${item.hint})` : ''}.`,
      })
    }
  }
  errors.push(...result.mediaErrors)

  // Англи (хоёрдогч) хувилбар: эхэлсэн, эсвэл «Англиар нийтлэх» сонгосон бол нэр, товч заавал.
  const publishEn = !!(data as { publishEn?: boolean }).publishEn
  for (const other of SECONDARY_LOCALES) {
    let doc: ProjectLike | null = locale === other ? data : null
    if (!doc && id !== undefined) doc = await loadLocale(req, id, other)
    if (!doc && !publishEn) continue
    const gaps = secondaryLocaleGaps(pickLocalized(doc ?? {}), publishEn)
    if (gaps.length > 0) {
      errors.push({
        path: locale === other ? 'summary' : 'publishEn',
        message: publishEn
          ? `«Англиар нийтлэх» сонгосон тул ${gaps.join(', ')} англиар бөглөнө.`
          : `Англи хувилбар эхэлсэн тул ${gaps.join(', ')} англиар бөглөнө.`,
      })
    }
  }

  if (errors.length > 0) {
    throw new ValidationError({ collection: collection.slug, errors }, req.t)
  }
  return data
}

const LOCALIZED = ['title', 'summary', 'role', 'problem', 'solution', 'features'] as const

function pickLocalized(doc: ProjectLike): ProjectLike {
  const out: ProjectLike = {}
  for (const k of LOCALIZED) if (k in doc) out[k] = doc[k]
  return out
}
