/**
 * Төслийн төлөв: Payload-ийн сонголт ба сайтын «Төлөвийн шошго» хоёулаа эндээс авна.
 * tone нь шошгоны цэгийн өнгө (tokens.css-ийн --status-*).
 */
export const PROJECT_STATUSES = [
  { label: 'Санаа', labelEn: 'Idea', value: 'idea', tone: 'idle' },
  { label: 'Хөгжүүлэлтэд', labelEn: 'In development', value: 'in-development', tone: 'active' },
  { label: 'Прототип', labelEn: 'Prototype', value: 'prototype', tone: 'active' },
  { label: 'Ашиглалтад', labelEn: 'In use', value: 'in-use', tone: 'live' },
  { label: 'Нийтлэгдэж байна', labelEn: 'Publishing', value: 'publishing', tone: 'live' },
  { label: 'Түр зогссон', labelEn: 'Paused', value: 'paused', tone: 'paused' },
  { label: 'Архив', labelEn: 'Archived', value: 'archived', tone: 'idle' },
] as const

export type ProjectStatus = (typeof PROJECT_STATUSES)[number]['value']
export type StatusTone = (typeof PROJECT_STATUSES)[number]['tone']

export function statusInfo(value: string | null | undefined) {
  return PROJECT_STATUSES.find((s) => s.value === value) ?? null
}
