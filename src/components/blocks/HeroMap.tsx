import React from 'react'

import type { ProjectSummary } from '@/components/ui/ProjectCard'
import type { CategoryRef } from '@/components/ui/types'
import { contrastRatio } from '@/lib/contrast'
import { categoryStyle, safeHex } from '@/lib/ui'

import styles from './HeroMap.module.css'

/**
 * Нүүрний «Төслийн газрын зураг» (батлагдсан дизайн, Main): өндрийн шугам зурагдаж,
 * төсөл бүр дугаартай цэгээр гарч ирнэ, замын шугам 3 удаа урсаад зогсоно.
 * Ангиллын товч эсвэл гарчгийн тодруулсан үг дээр очиход тухайн ангиллын цэгүүд тодорно
 * (CSS :has(), JS-гүй). Бүгд server-ээр render, клиент JS нэмэхгүй.
 * Шугамууд хийсвэр хэв маяг; бодит хил биш.
 */

/** Дизайны 9 байрлал (viewBox 600×480). Төсөл 9-өөс олон бол эхний 9. */
const SPOTS: [number, number][] = [
  [290, 250],
  [400, 180],
  [160, 300],
  [200, 140],
  [470, 330],
  [520, 140],
  [96, 210],
  [360, 392],
  [548, 262],
]

const CONTOURS = [
  'M150 250c0-70 60-120 130-120s150 40 150 110-70 120-150 120-130-40-130-110z',
  'M185 250c0-50 45-88 100-88s110 30 110 82-50 88-110 88-100-30-100-82z',
  'M220 250c0-32 30-58 68-58s72 20 72 54-32 58-72 58-68-22-68-54z',
  'M255 250c0-16 16-30 36-30s36 12 36 28-16 30-36 30-36-12-36-28z',
  'M60 420c80-40 160-20 240-60s200-30 300-90',
  'M40 460c100-40 180-10 270-50s210-30 310-80',
  'M0 90c80 20 150-10 220 10s120 40 200 0 140-40 180-30',
  'M0 50c90 20 160-10 230 8s130 36 210-4 120-36 160-30',
]

/** Цэгийн дугаарын өнгө: ангиллын өнгөн дээр уншигдах (цагаан эсвэл бараан). */
function pinText(color: string | undefined): string {
  if (!color) return 'var(--on-ink)'
  return contrastRatio(color, '#fbfaf6') >= 3 ? '#fbfaf6' : '#15171a'
}

export type HeroMapLabels = {
  aria: string
  badge: string
  legend: string
}

export function HeroMap({
  projects,
  categories,
  hrefFor,
  workHref,
  labels,
}: {
  projects: (ProjectSummary & { featured?: boolean | null })[]
  categories: CategoryRef[]
  hrefFor: (slug: string) => string
  workHref: (cat: string) => string
  labels: HeroMapLabels
}) {
  const shown = projects.slice(0, SPOTS.length)
  if (shown.length === 0) return null
  const catIndex = new Map(categories.map((c, i) => [c.slug, i]))
  const counts = new Map<string, number>()
  for (const p of projects)
    if (p.category) counts.set(p.category.slug, (counts.get(p.category.slug) ?? 0) + 1)
  const legend = categories.filter((c) => counts.has(c.slug)).slice(0, 8)
  const pulseAt = Math.max(
    0,
    shown.findIndex((p) => p.featured),
  )

  return (
    <figure className={styles.figure}>
      <div className={styles.frame}>
        <svg
          viewBox="0 0 600 480"
          preserveAspectRatio="xMidYMid slice"
          className={styles.svg}
          role="group"
          aria-label={labels.aria}
        >
          <g className={styles.contours} aria-hidden="true">
            {CONTOURS.map((d, i) => (
              <path key={i} d={d} pathLength={1} style={{ '--i': i } as React.CSSProperties} />
            ))}
          </g>
          <path
            className={styles.flow}
            d="M40 360 L160 300 L290 250 L400 180 L520 140"
            aria-hidden="true"
          />
          {shown.map((p, i) => {
            const [x, y] = SPOTS[i]
            const color = safeHex(p.category?.color)
            const ci = p.category ? catIndex.get(p.category.slug) : undefined
            const n = p.number ?? String(i + 1).padStart(2, '0')
            return (
              <a
                key={p.slug}
                href={hrefFor(p.slug)}
                className={styles.pinLink}
                data-pin=""
                data-ci={ci}
                aria-label={`${n}, ${p.title}`}
                style={categoryStyle(p.category)}
              >
                <title>{p.title}</title>
                <g className={styles.pin} style={{ '--i': i } as React.CSSProperties}>
                  <circle cx={x} cy={y} r={18} />
                  <text x={x} y={y + 5} style={{ fill: `light-dark(${pinText(color)}, #111214)` }}>
                    {n}
                  </text>
                </g>
              </a>
            )
          })}
          {(() => {
            const [x, y] = SPOTS[pulseAt]
            return (
              <circle
                className={styles.pulse}
                cx={x}
                cy={y}
                r={30}
                style={categoryStyle(shown[pulseAt].category)}
                aria-hidden="true"
              />
            )
          })()}
        </svg>
        <span className={styles.badge} aria-hidden="true">
          {labels.badge}
        </span>
      </div>
      {legend.length > 0 && (
        <figcaption className={styles.legend} aria-label={labels.legend}>
          {legend.map((c) => (
            <a
              key={c.slug}
              href={workHref(c.slug)}
              className={styles.chip}
              data-hl={catIndex.get(c.slug)}
              style={categoryStyle(c)}
            >
              <span className={styles.dot} aria-hidden="true" />
              {c.name}
              <span className={styles.count}>{counts.get(c.slug)}</span>
            </a>
          ))}
        </figcaption>
      )}
    </figure>
  )
}
