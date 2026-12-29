import type { Metadata } from 'next'
import React from 'react'

import { Button } from '@/components/ui/Button'

import styles from './not-found.module.css'

export const metadata: Metadata = {
  title: 'Хуудас олдсонгүй',
  robots: { index: false, follow: false },
}

/** 404: юу болсныг энгийнээр хэлж, гол хуудсууд руу чиглүүлнэ. */
export default function NotFound() {
  return (
    <div className={`wrap ${styles.page}`}>
      <p className="eyebrow">404</p>
      <h1 className={`display ${styles.title}`}>
        Энэ хуудас <em>олдсонгүй</em>
      </h1>
      <p className="lead">Холбоос хуучирсан эсвэл буруу бичигдсэн байж магадгүй.</p>
      <div className={styles.actions}>
        <Button href="/" variant="primary" size="lg">
          Нүүр хуудас
        </Button>
        <Button href="/work" variant="secondary" size="lg" arrow>
          Төслүүд
        </Button>
      </div>
    </div>
  )
}
