'use client'

import { useAllFormFields, useConfig, useLocale } from '@payloadcms/ui'
import { reduceFieldsToValues } from 'payload/shared'
import { useEffect, useMemo, useState } from 'react'

import {
  type Completeness,
  mediaIdsOf,
  type MediaInfo,
  projectCompleteness,
  type ProjectLike,
} from '@/lib/projectTemplate'

/**
 * Маягтын одоогийн утгаар «Бүрэн байдал»-ыг тооцно. Холбосон зургийн хэмжээ, alt-ыг
 * өөрийн домэйны API-аас (нэвтэрсэн cookie-гоор) татна. Сервер ижил дүрмээр дахин шалгана.
 */
export function useProjectCompleteness(): Completeness & { loadingMedia: boolean } {
  const [fields] = useAllFormFields()
  const { config } = useConfig()
  const locale = useLocale()
  const values = useMemo(() => reduceFieldsToValues(fields, true) as ProjectLike, [fields])
  const ids = useMemo(() => mediaIdsOf(values), [values])
  const key = `${locale?.code ?? ''}|${ids.join(',')}`

  const [media, setMedia] = useState<{ key: string; map: Map<number | string, MediaInfo> }>({
    key: '',
    map: new Map(),
  })

  useEffect(() => {
    if (ids.length === 0) return
    const controller = new AbortController()
    const params = new URLSearchParams({ depth: '0', limit: String(ids.length) })
    if (locale?.code) params.set('locale', locale.code)
    params.set('fallback-locale', 'none')
    ids.forEach((id, i) => params.set(`where[id][in][${i}]`, String(id)))
    for (const f of ['alt', 'mimeType', 'width', 'height', 'filesize'])
      params.set(`select[${f}]`, 'true')
    const url = `${config.serverURL ?? ''}${config.routes.api}/media?${params.toString()}`
    fetch(url, { credentials: 'include', signal: controller.signal })
      .then((r) => (r.ok ? r.json() : { docs: [] }))
      .then((json: { docs?: MediaInfo[] }) => {
        const map = new Map<number | string, MediaInfo>()
        for (const d of json.docs ?? []) map.set(d.id, d)
        setMedia({ key, map })
      })
      .catch(() => {})
    return () => controller.abort()
    // key нь ids ба хэлийг агуулна.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, config.serverURL, config.routes.api])

  const empty = ids.length === 0
  const result = useMemo(
    () => projectCompleteness(values, empty ? new Map() : media.map),
    [values, empty, media.map],
  )
  return { ...result, loadingMedia: ids.length > 0 && media.key !== key }
}
