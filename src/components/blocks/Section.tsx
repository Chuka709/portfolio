import React from 'react'

import { cx } from '@/lib/ui'

import styles from './Section.module.css'

export type BlockSettingsValue = {
  animation?: 'full' | 'soft' | 'off' | null
  background?: 'bg' | 'surface' | 'band' | null
  hideOnMobile?: boolean | null
}

const BACKGROUNDS = new Set(['bg', 'surface', 'band'])

/** Блок бүрийн гадна хүрээ: дэвсгэр (токеноор), анимэшний түвшин, утсанд нуух. */
export function Section({
  settings,
  label,
  children,
  id,
}: {
  settings?: BlockSettingsValue | null
  label?: string | null
  children: React.ReactNode
  id?: string | null
}) {
  const bg =
    settings?.background && BACKGROUNDS.has(settings.background) ? settings.background : 'bg'
  const anim = settings?.animation ?? 'full'
  return (
    <section
      className={cx(styles.section, settings?.hideOnMobile && styles.hideMobile)}
      data-bg={bg}
      aria-label={label ?? undefined}
      id={id ?? undefined}
    >
      <div className={cx('wrap', anim === 'full' && 'reveal', anim === 'soft' && styles.soft)}>
        {children}
      </div>
    </section>
  )
}

export function BlockHeading({ children }: { children?: React.ReactNode }) {
  if (!children) return null
  return <h2 className={styles.head}>{children}</h2>
}
