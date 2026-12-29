import { getImageProps } from 'next/image'
import React from 'react'

import { cx, mediaSrc } from '@/lib/ui'

import styles from './ImageSlot.module.css'

/** Төсөл оруулах нэгдсэн загварын зургийн харьцаанууд. */
export const IMAGE_RATIOS = {
  cover: '16 / 10', // нүүр зураг 1600×1000, desktop дэлгэц 2880×1800
  card: '4 / 3', // карт 1200×900
  wide: '16 / 9', // видео
  phone: '9 / 19', // утасны дэлгэц 1170×2532
  og: '1200 / 630', // хуваалцах зураг
  square: '1 / 1', // лого 512×512
} as const

export type ImageRatio = keyof typeof IMAGE_RATIOS

type Props = {
  /** Зургийн URL (Payload media). Байхгүй бол хоосон слот (label-тай). */
  src?: string | null
  alt: string
  ratio?: ImageRatio
  /**
   * Хөтөч зөв хэмжээг сонгох `sizes` — заавал (буруу бол утсанд том зураг татна).
   * Жишээ: '(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw'
   */
  sizes: string
  /** Зөвхөн дэлгэцийн дээд хэсгийн (LCP) зурагт: eager + fetchpriority=high. */
  priority?: boolean
  contain?: boolean
  radius?: 'img' | 'card'
  emptyLabel?: string
  className?: string
  style?: React.CSSProperties
}

/**
 * Зургийн слот: харьцаа нь урьдчилан тогтсон тул ачаалах үед хуудас үсрэхгүй (CLS 0).
 * next/image-ийн оновчлогч (AVIF/WebP, хэмжээ тус бүр) ашиглана; дэлгэцээс гадуурхыг lazy.
 */
export function ImageSlot({
  src,
  alt,
  ratio = 'card',
  sizes,
  priority,
  contain,
  radius = 'img',
  emptyLabel,
  className,
  style,
}: Props) {
  const boxStyle = {
    aspectRatio: IMAGE_RATIOS[ratio],
    '--radius': radius === 'card' ? 'var(--radius-card)' : 'var(--radius-img)',
    ...style,
  } as React.CSSProperties

  if (!src) {
    return (
      <div
        className={cx(styles.slot, styles.empty, className)}
        style={boxStyle}
        role={emptyLabel ? 'img' : undefined}
        aria-label={emptyLabel ? alt : undefined}
        aria-hidden={emptyLabel ? undefined : true}
      >
        {emptyLabel && <span className={styles.label}>{emptyLabel}</span>}
      </div>
    )
  }

  // getImageProps: srcset/sizes-ийг серверт бэлдэж энгийн <img> render хийнэ — клиент JS 0.
  const { props: img } = getImageProps({
    src: mediaSrc(src),
    alt,
    fill: true,
    sizes,
    loading: priority ? 'eager' : 'lazy',
    fetchPriority: priority ? 'high' : undefined,
  })

  return (
    <div className={cx(styles.slot, contain && styles.contain, className)} style={boxStyle}>
      {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- alt нь img props-д */}
      <img {...img} />
    </div>
  )
}
