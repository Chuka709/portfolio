/**
 * «Төсөл оруулах нэгдсэн загвар»-ын дүрэм. Сервер (нийтлэхийн өмнөх шалгалт) ба
 * админы «Бүрэн байдал» самбар хоёулаа энэ нэг файлаас авна, тиймээс хоёр өөр дүрэм
 * хэзээ ч үүсэхгүй. Payload, React-аас хамааралгүй цэвэр функц.
 */

export type MediaKind = 'raster' | 'svg' | 'video'

/** Шалгалтад хэрэгтэй медиа мэдээлэл (Media баримтын хэсэг). */
export type MediaInfo = {
  id: number | string
  mimeType?: string | null
  width?: number | null
  height?: number | null
  filesize?: number | null
  alt?: string | null
}

export type ImageSpec = {
  field: string
  label: string
  kinds: MediaKind[]
  /** Өргөн:өндрийн харьцаа. */
  ratio?: [number, number]
  /** Хамгийн бага хэмжээ (px). */
  min?: { width: number; height: number }
  /** SVG-ээс бусад үед дөрвөлжин эсэх (лого). */
  square?: boolean
}

/** Харьцааны зөвшөөрөгдөх зөрүү: утасны дэлгэц бүрийн 1179×2556 гэх мэт жижиг ялгааг тэвчинэ. */
export const RATIO_TOLERANCE = 0.015

export const RASTER_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'] as const
export const SVG_MIME_TYPE = 'image/svg+xml'
export const VIDEO_MIME_TYPES = ['video/mp4', 'video/webm'] as const

export const IMAGE_SPECS: ImageSpec[] = [
  {
    field: 'cover',
    label: 'Нүүр зураг',
    kinds: ['raster'],
    ratio: [16, 10],
    min: { width: 1600, height: 1000 },
  },
  {
    field: 'desktopScreens',
    label: 'Desktop дэлгэц',
    kinds: ['raster'],
    ratio: [16, 10],
    min: { width: 2880, height: 1800 },
  },
  {
    field: 'cardImage',
    label: 'Картын зураг',
    kinds: ['raster'],
    ratio: [4, 3],
    min: { width: 1200, height: 900 },
  },
  {
    field: 'ogImage',
    label: 'Хуваалцах зураг',
    kinds: ['raster'],
    ratio: [1200, 630],
    min: { width: 1200, height: 630 },
  },
  {
    field: 'mobileScreens',
    label: 'Утасны дэлгэц',
    kinds: ['raster'],
    ratio: [1170, 2532],
    min: { width: 1170, height: 2532 },
  },
  {
    field: 'logo',
    label: 'Лого',
    kinds: ['svg', 'raster'],
    square: true,
    min: { width: 512, height: 512 },
  },
  { field: 'video', label: 'Видео', kinds: ['video'] },
  { field: 'architectureImage', label: 'Архитектурын зураг', kinds: ['svg', 'raster'] },
  { field: 'categoryExtras', label: 'Ангиллын нэмэлт зураг', kinds: ['raster', 'video'] },
]

export function mediaKind(mimeType: string | null | undefined): MediaKind | null {
  if (!mimeType) return null
  if (mimeType === SVG_MIME_TYPE) return 'svg'
  if ((RASTER_MIME_TYPES as readonly string[]).includes(mimeType)) return 'raster'
  if ((VIDEO_MIME_TYPES as readonly string[]).includes(mimeType)) return 'video'
  return null
}

const KIND_LABEL: Record<MediaKind, string> = { raster: 'зураг', svg: 'SVG', video: 'видео' }

/** Нэг медиа файлыг загвартай тулгана. Зөрчил байвал монгол тайлбар, үгүй бол null. */
export function checkMediaSpec(spec: ImageSpec, media: MediaInfo): string | null {
  const kind = mediaKind(media.mimeType)
  if (!kind || !spec.kinds.includes(kind)) {
    return `${spec.label}: зөвхөн ${spec.kinds.map((k) => KIND_LABEL[k]).join(' эсвэл ')} оруулна.`
  }
  if (kind !== 'raster') return null

  const { width, height } = media
  if (!width || !height) return `${spec.label}: зургийн хэмжээг уншиж чадсангүй.`
  if (spec.square && Math.abs(width / height - 1) > RATIO_TOLERANCE) {
    return `${spec.label}: дөрвөлжин (1:1) байна. Одоо ${width}×${height}.`
  }
  if (spec.ratio) {
    const [rw, rh] = spec.ratio
    const target = rw / rh
    if (Math.abs(width / height / target - 1) > RATIO_TOLERANCE) {
      return `${spec.label}: харьцаа ${ratioLabel(spec)} байна. Одоо ${width}×${height}.`
    }
  }
  if (spec.min && (width < spec.min.width || height < spec.min.height)) {
    return `${spec.label}: дор хаяж ${spec.min.width}×${spec.min.height} px байна. Одоо ${width}×${height}.`
  }
  return null
}

function ratioLabel(spec: ImageSpec): string {
  if (!spec.ratio) return ''
  const [w, h] = spec.ratio
  if (spec.field === 'mobileScreens') return '9:19.5'
  if (spec.field === 'ogImage') return '1200:630'
  return `${w}:${h}`
}

/** Төслийн өгөгдөл: Payload-ийн баримт эсвэл админы маягтын утга (нэг хэлний). */
export type ProjectLike = Record<string, unknown>

/** Upload/relationship талбарын утгаас ID-г гаргана (ID эсвэл populate хийсэн объект). */
export function relationId(value: unknown): number | string | null {
  if (typeof value === 'number' || (typeof value === 'string' && value !== '')) return value
  if (value && typeof value === 'object' && 'id' in value) {
    const id = (value as { id: unknown }).id
    if (typeof id === 'number' || typeof id === 'string') return id
  }
  return null
}

export function relationIds(value: unknown): (number | string)[] {
  const list = Array.isArray(value) ? value : value == null ? [] : [value]
  return list.map(relationId).filter((id): id is number | string => id !== null)
}

/** Төсөлд холбогдсон бүх медиа ID (давхардалгүй). */
export function mediaIdsOf(doc: ProjectLike): (number | string)[] {
  const ids = new Set<number | string>()
  for (const spec of IMAGE_SPECS) for (const id of relationIds(doc[spec.field])) ids.add(id)
  return [...ids]
}

const filled = (v: unknown) => typeof v === 'string' && v.trim().length > 0
const rows = (v: unknown) => (Array.isArray(v) ? (v as Record<string, unknown>[]) : [])

export type CompletenessItem = {
  key: string
  label: string
  /** Админд алдааг харуулах талбарын зам. */
  path: string
  done: boolean
  hint?: string
}

export type Completeness = {
  items: CompletenessItem[]
  done: number
  total: number
  complete: boolean
  /** Зургийн загварын зөрчил (бүрэн байдлын тоонд ордоггүй, гэхдээ нийтлэхийг хаана). */
  mediaErrors: { path: string; message: string }[]
}

/**
 * Од (*) тэмдэгтэй 14 зүйл ба зургийн загвар. `media` нь ID → медиа мэдээлэл; олдохгүй
 * медиаг «дутуу» гэж үзнэ (сервер дээр бүгдийг ачаалсан байна, админд ачаалж байх үед ч мөн).
 */
export function projectCompleteness(
  doc: ProjectLike,
  media: Map<number | string, MediaInfo>,
): Completeness {
  const coverId = relationId(doc.cover)
  const cover = coverId === null ? undefined : media.get(coverId)
  const screens = relationIds(doc.desktopScreens)
  const stack = rows(doc.stack).filter((r) => filled(r.label))
  const features = rows(doc.features)
  const featuresDone =
    features.length >= 3 &&
    features.length <= 6 &&
    features.every((f) => filled(f.title) && filled(f.text))

  const items: CompletenessItem[] = [
    { key: 'title', label: 'Нэр', path: 'title', done: filled(doc.title) },
    { key: 'slug', label: 'Холбоос (slug)', path: 'slug', done: filled(doc.slug) },
    {
      key: 'category',
      label: 'Ангилал',
      path: 'category',
      done: relationId(doc.category) !== null,
    },
    { key: 'status', label: 'Төлөв', path: 'status', done: filled(doc.status) },
    { key: 'summary', label: 'Товч тайлбар', path: 'summary', done: filled(doc.summary) },
    { key: 'period', label: 'Хугацаа', path: 'periodStart', done: filled(doc.periodStart) },
    { key: 'role', label: 'Миний үүрэг', path: 'role', done: filled(doc.role) },
    {
      key: 'stack',
      label: 'Стек',
      path: 'stack',
      done: stack.length >= 1 && stack.length <= 8,
      hint: '1–8 шошго',
    },
    { key: 'cover', label: 'Нүүр зураг', path: 'cover', done: coverId !== null },
    {
      key: 'coverAlt',
      label: 'Нүүр зургийн тайлбар (alt)',
      path: 'cover',
      done: filled(cover?.alt),
    },
    {
      key: 'desktopScreens',
      label: 'Desktop дэлгэц',
      path: 'desktopScreens',
      done: screens.length >= 3 && screens.length <= 6,
      hint: `3–6 ширхэг, одоо ${screens.length}`,
    },
    { key: 'problem', label: 'Асуудал', path: 'problem', done: filled(doc.problem) },
    { key: 'solution', label: 'Шийдэл', path: 'solution', done: filled(doc.solution) },
    {
      key: 'features',
      label: 'Гол боломжууд',
      path: 'features',
      done: featuresDone,
      hint: `3–6 мөр, гарчиг ба тайлбартай; одоо ${features.length}`,
    },
  ]

  const mediaErrors: Completeness['mediaErrors'] = []
  for (const spec of IMAGE_SPECS) {
    for (const id of relationIds(doc[spec.field])) {
      const info = media.get(id)
      if (!info) continue
      const message = checkMediaSpec(spec, info)
      if (message) mediaErrors.push({ path: spec.field, message })
    }
  }

  const done = items.filter((i) => i.done).length
  return {
    items,
    done,
    total: items.length,
    complete: done === items.length && mediaErrors.length === 0,
    mediaErrors,
  }
}

/**
 * Англи хувилбар: аль нэг текст бөглөсөн бол нэр ба товч тайлбар хоёулаа бэлэн байна
 * (загварын «Нийтлэхийн өмнө шалгах» хэсэг). Бүр хоосон бол англи хувилбаргүй гэж үзнэ.
 */
export const LOCALIZED_TEXT_FIELDS = ['title', 'summary', 'role', 'problem', 'solution'] as const

/**
 * Англи хувилбарын дутуу: эхэлсэн бол (эсвэл `required` — «Англиар нийтлэх» сонгосон бол)
 * нэр ба товч тайлбар заавал.
 */
export function secondaryLocaleGaps(doc: ProjectLike, required = false): string[] {
  const started = LOCALIZED_TEXT_FIELDS.some((f) => filled(doc[f]))
  if (!started && !required) return []
  const gaps: string[] = []
  if (!filled(doc.title)) gaps.push('Нэр')
  if (!filled(doc.summary)) gaps.push('Товч тайлбар')
  return gaps
}
