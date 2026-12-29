import React from 'react'

import { Button } from '@/components/ui/Button'
import { localePath, t, type Locale } from '@/i18n'

import styles from './notFound.module.css'

export const notFoundMetadata = (locale: Locale) => ({
  title: t(locale).notFound.meta,
  robots: { index: false, follow: false },
})

/** 404: юу болсныг энгийнээр хэлж, гол хуудсууд руу чиглүүлнэ. Англид монгол хувилбар руу. */
export function NotFoundView({ locale }: { locale: Locale }) {
  const d = t(locale)
  return (
    <div className={`wrap ${styles.page}`}>
      <p className="eyebrow">404</p>
      <h1 className={`display ${styles.title}`}>
        {d.notFound.title1} <em>{d.notFound.title2}</em>
      </h1>
      <p className="lead">{d.notFound.text}</p>
      <div className={styles.actions}>
        <Button href={localePath(locale, '/')} variant="primary" size="lg">
          {d.home}
        </Button>
        <Button href={localePath(locale, '/work')} variant="secondary" size="lg" arrow>
          {d.work.title}
        </Button>
        {locale === 'en' && (
          <Button href="/" variant="secondary" size="lg">
            <span lang="mn">{d.notFound.other}</span>
          </Button>
        )}
      </div>
    </div>
  )
}
