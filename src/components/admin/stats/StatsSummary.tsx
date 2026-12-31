import type { ServerProps } from 'payload'
import React from 'react'

import { hasRole, ROLES } from '@/access'
import { change, getStats } from '@/lib/stats/query'

/** Хяналтын самбарын дээд талд: сүүлийн 7 хоногийн үзэлт, зочин, «Статистик» руу холбоос. */
export async function StatsSummary({ payload, user }: ServerProps) {
  if (!hasRole(user as never, ...ROLES)) return null
  let stats
  try {
    stats = await getStats(payload, 7)
  } catch {
    return null
  }
  const fmt = (n: number) => n.toLocaleString('en-US')
  const c = change(stats.totals.views, stats.previous.views)
  return (
    <a className="pf-stats-summary" href="/admin/stats?range=7">
      <span className="pf-stats-summary__title">Сүүлийн 7 хоног</span>
      <span>
        <b>{fmt(stats.totals.views)}</b> үзэлт · <b>{fmt(stats.totals.visitors)}</b> зочин
        {c !== null ? ` · ${c > 0 ? '+' : ''}${c}% өмнөх 7 хоногоос` : ''}
      </span>
      <span className="pf-stats-summary__more">Статистик харах →</span>
    </a>
  )
}
