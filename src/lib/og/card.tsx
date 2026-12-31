import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

import { ImageResponse } from 'next/og'
import React from 'react'

import { MARK_RIDGE, MARK_SUN } from '@/lib/logoMark'

/**
 * Хуваалцах (Open Graph) зураг 1200×630: «Нурууны м» тэмдэг, «Цаас ба бэх» өнгө, Playfair гарчиг.
 * Build/ISR үед л зурна (static), хэрэглэгчийн хөтөчид JS нэмэхгүй. Текст нь зөвхөн CMS-ийн
 * нийтлэгдсэн агуулгаас (URL-аас дурын текст авахгүй).
 */
export const OG_SIZE = { width: 1200, height: 630 } as const

export type OgColors = { bg: string; ink: string; muted: string }

export type OgCard = {
  /** Дээд мөр: сайтын нэр, үүрэг, домэйн. */
  siteName: string
  role: string
  host?: string
  /** Гарчгийн дээрх жижиг шошго (ангилал, хэсэг). */
  kicker?: string | null
  /** Шошгоны цэгийн өнгө (#RRGGBB). */
  accent?: string | null
  title: string
  description?: string | null
  colors: OgColors
}

/** Зургийн чимэглэлийн тогтмол өнгө (tokens.css-ийн --line, --cat-game-тэй ижил). */
const LINE = '#d6d0c2'
const SUN = '#d9412b'

const clean = (s: string) => s.replace(/\s+/g, ' ').trim()

/** Үгийн заагаар таслаад «…» нэмнэ. */
export function truncate(text: string, max: number): string {
  const s = clean(text)
  if (s.length <= max) return s
  const cut = s.slice(0, max - 1)
  const space = cut.lastIndexOf(' ')
  return `${(space > max * 0.6 ? cut.slice(0, space) : cut).replace(/[\s,.;:–—-]+$/, '')}…`
}

/** Гарчгийн урт бага бол том, урт бол жижиг үсэг (3 мөрөөс хэтрэхгүй). */
export function titleSize(title: string): number {
  const n = clean(title).length
  if (n <= 24) return 88
  if (n <= 44) return 72
  if (n <= 70) return 58
  return 50
}

export function cardContent(card: OgCard) {
  const title = truncate(card.title, 96)
  return {
    title,
    titleSize: titleSize(title),
    description: card.description ? truncate(card.description, 150) : null,
    kicker: card.kicker ? truncate(card.kicker, 48) : null,
  }
}

function Mark({ size, ink, paper }: { size: number; ink: string; paper: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32">
      <rect width="32" height="32" rx="9" fill={ink} />
      <path
        d={MARK_RIDGE}
        fill="none"
        stroke={paper}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={MARK_SUN.cx} cy={MARK_SUN.cy} r={MARK_SUN.r} fill={SUN} />
    </svg>
  )
}

export function OgCardView({ card }: { card: OgCard }) {
  const { bg, ink, muted } = card.colors
  const c = cardContent(card)
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '64px 72px 68px',
        background: bg,
        color: ink,
        fontFamily: 'Manrope',
        position: 'relative',
      }}
    >
      {/* Чимэглэл: «м»-ийн нуруу том, бүдэг, баруун доод буланд; дээр нь нар. */}
      <svg
        width="560"
        height="560"
        viewBox="0 0 32 32"
        style={{ position: 'absolute', right: -70, bottom: -205 }}
      >
        <path
          d={MARK_RIDGE}
          fill="none"
          stroke={LINE}
          strokeWidth="0.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx={MARK_SUN.cx} cy={MARK_SUN.cy} r={MARK_SUN.r - 0.4} fill={SUN} opacity="0.9" />
      </svg>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <Mark size={60} ink={ink} paper={bg} />
          <div style={{ display: 'flex', flexDirection: 'column', marginLeft: 18 }}>
            <span style={{ fontSize: 30, fontWeight: 600, letterSpacing: '-0.01em' }}>
              {card.siteName}
            </span>
            <span style={{ fontSize: 20, color: muted, marginTop: 2 }}>{card.role}</span>
          </div>
        </div>
        {card.host && <span style={{ fontSize: 22, color: muted }}>{card.host}</span>}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', maxWidth: 900 }}>
        {c.kicker && (
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: 22 }}>
            <div
              style={{
                width: 14,
                height: 14,
                borderRadius: 7,
                background: card.accent || SUN,
                marginRight: 14,
              }}
            />
            <span
              style={{
                fontSize: 22,
                fontWeight: 600,
                color: muted,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
              }}
            >
              {c.kicker}
            </span>
          </div>
        )}
        <div
          style={{
            fontFamily: 'Playfair',
            fontWeight: 600,
            fontSize: c.titleSize,
            lineHeight: 1.06,
            letterSpacing: '-0.015em',
          }}
        >
          {c.title}
        </div>
        {c.description && (
          <div
            style={{
              fontSize: 28,
              lineHeight: 1.4,
              color: muted,
              marginTop: 24,
              maxWidth: 760,
            }}
          >
            {c.description}
          </div>
        )}
      </div>
    </div>
  )
}

/** Фонтыг нэг удаа уншина (TTF: Satori woff2 уншдаггүй; scripts/fonts/og-fonts.py). */
let fonts: Promise<NonNullable<ConstructorParameters<typeof ImageResponse>[1]>['fonts']> | null =
  null
const loadFonts = () =>
  (fonts ??= (async () => {
    const dir = join(process.cwd(), 'src/lib/og/fonts')
    const [playfair, manrope, manropeBold] = await Promise.all(
      ['playfair-600.ttf', 'manrope-400.ttf', 'manrope-600.ttf'].map((f) => readFile(join(dir, f))),
    )
    return [
      { name: 'Playfair', data: playfair, weight: 600 as const, style: 'normal' as const },
      { name: 'Manrope', data: manrope, weight: 400 as const, style: 'normal' as const },
      { name: 'Manrope', data: manropeBold, weight: 600 as const, style: 'normal' as const },
    ]
  })().catch((error) => {
    fonts = null
    throw error
  }))

export async function renderOgCard(card: OgCard): Promise<ImageResponse> {
  return new ImageResponse(<OgCardView card={card} />, {
    ...OG_SIZE,
    fonts: await loadFonts(),
  })
}
