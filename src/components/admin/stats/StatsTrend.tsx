'use client'

import React, { useId, useState } from 'react'

export type TrendPoint = { label: string; short: string; views: number; visitors: number }

const W = 720
const H = 220
const PAD = { top: 12, right: 12, bottom: 26, left: 40 }

/** «Хэдэн хүн үзсэн»-ий график: үзэлт (талбайтай шугам) ба зочин (шугам), нэг тэнхлэг. Хулгана, гар (сум)-аар өдөр сонгоно. */
export function StatsTrend({ points }: { points: TrendPoint[] }) {
  const [active, setActive] = useState<number | null>(null)
  const id = useId()
  const max = Math.max(1, ...points.map((p) => Math.max(p.views, p.visitors)))
  const step = niceStep(max)
  const top = Math.ceil(max / step) * step
  const iw = W - PAD.left - PAD.right
  const ih = H - PAD.top - PAD.bottom
  const x = (i: number) => PAD.left + (points.length > 1 ? (i / (points.length - 1)) * iw : iw / 2)
  const y = (v: number) => PAD.top + ih - (v / top) * ih
  const line = (key: 'views' | 'visitors') =>
    points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p[key]).toFixed(1)}`).join('')
  const area = `${line('views')}L${x(points.length - 1).toFixed(1)},${y(0)}L${x(0).toFixed(1)},${y(0)}Z`
  const ticks = Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step)
  const labelEvery = Math.max(1, Math.ceil(points.length / 7))
  const a = active === null ? null : points[active]

  const pick = (clientX: number, rect: DOMRect) => {
    const rel = ((clientX - rect.left) / rect.width) * W
    const i = Math.round(((rel - PAD.left) / iw) * (points.length - 1))
    setActive(Math.min(points.length - 1, Math.max(0, i)))
  }

  return (
    <div className="pf-stats-trend">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-labelledby={`${id}-t`}
        tabIndex={0}
        onPointerMove={(e) => pick(e.clientX, e.currentTarget.getBoundingClientRect())}
        onPointerLeave={() => setActive(null)}
        onBlur={() => setActive(null)}
        onKeyDown={(e) => {
          if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
          e.preventDefault()
          const d = e.key === 'ArrowLeft' ? -1 : 1
          setActive((cur) =>
            Math.min(points.length - 1, Math.max(0, (cur ?? (d < 0 ? points.length : -1)) + d)),
          )
        }}
      >
        <title id={`${id}-t`}>Өдөр бүрийн үзэлт ба зочин</title>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} className="pf-stats-grid" />
            <text x={PAD.left - 8} y={y(t)} className="pf-stats-axis" textAnchor="end" dy="0.32em">
              {fmt(t)}
            </text>
          </g>
        ))}
        {points.map((p, i) =>
          i % labelEvery === 0 ? (
            <text key={p.label} x={x(i)} y={H - 6} className="pf-stats-axis" textAnchor="middle">
              {p.short}
            </text>
          ) : null,
        )}
        <path d={area} className="pf-stats-area" />
        <path d={line('views')} className="pf-stats-line pf-stats-line--views" />
        <path d={line('visitors')} className="pf-stats-line pf-stats-line--visitors" />
        {a && active !== null ? (
          <g>
            <line x1={x(active)} x2={x(active)} y1={PAD.top} y2={y(0)} className="pf-stats-cross" />
            <circle
              cx={x(active)}
              cy={y(a.views)}
              r={4.5}
              className="pf-stats-dot pf-stats-dot--views"
            />
            <circle
              cx={x(active)}
              cy={y(a.visitors)}
              r={4.5}
              className="pf-stats-dot pf-stats-dot--visitors"
            />
          </g>
        ) : null}
      </svg>
      {a && active !== null ? (
        <div
          className="pf-stats-tip"
          role="status"
          style={{ left: `${(x(active) / W) * 100}%` }}
          data-side={active > points.length / 2 ? 'left' : 'right'}
        >
          <strong>{a.label}</strong>
          <span>
            <i className="pf-stats-key pf-stats-key--views" aria-hidden="true" />
            <b>{fmt(a.views)}</b> үзэлт
          </span>
          <span>
            <i className="pf-stats-key pf-stats-key--visitors" aria-hidden="true" />
            <b>{fmt(a.visitors)}</b> зочин
          </span>
        </div>
      ) : null}
    </div>
  )
}

const fmt = (n: number) => n.toLocaleString('en-US')

function niceStep(max: number): number {
  const raw = max / 5
  const pow = 10 ** Math.floor(Math.log10(raw))
  const m = raw / pow
  return Math.max(1, (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * pow)
}
