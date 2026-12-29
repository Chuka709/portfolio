import Link from 'next/link'
import React from 'react'

import { Button } from '@/components/ui/Button'
import { safeHref } from '@/lib/ui'

import styles from './Header.module.css'
import { LogoMark } from './Logo'
import { MenuToggle } from './MenuToggle'
import { NAV_ITEMS, type NavKey } from './nav'
import { ThemeToggle } from './ThemeToggle'

type Props = {
  active?: NavKey
  name?: string
  role?: string
  /** Англи хувилбарын холбоос (4-р шатанд next-intl). Өгөхгүй бол товч харагдахгүй. */
  altLangHref?: string
}

/**
 * Толгой хэсэг: ≥1120px-д бүтэн цэс + «Хамтран ажиллах», түүнээс бага үед цэсний товч.
 * Server Component; зөвхөн цэсний товч client (жижиг).
 */
export function Header({
  active = 'home',
  name = 'Чука',
  role = 'хөгжүүлэгч',
  altLangHref,
}: Props) {
  const current = (key: string) => (key === active ? 'page' : undefined)
  const lang = safeHref(altLangHref)

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link href="/" className={styles.brand} aria-label={`${name}, нүүр хуудас`}>
          <LogoMark />
          <span className={styles.brandText} aria-hidden="true">
            <span className={styles.brandName}>{name}</span>
            <span className={styles.brandRole}>{role}</span>
          </span>
        </Link>

        <nav className={styles.nav} aria-label="Үндсэн цэс">
          {NAV_ITEMS.map((n) => (
            <Link
              key={n.key}
              href={n.href}
              className={styles.navLink}
              aria-current={current(n.key)}
            >
              {n.label}
            </Link>
          ))}
        </nav>

        <div className={styles.actions}>
          <ThemeToggle />
          {lang && (
            <a
              href={lang}
              className={styles.lang}
              lang="en"
              hrefLang="en"
              aria-label="English version"
            >
              EN
            </a>
          )}
          <Button href="/contact" className={styles.cta}>
            Хамтран ажиллах
          </Button>
          <MenuToggle>
            {NAV_ITEMS.map((n, i) => (
              <Link
                key={n.key}
                href={n.href}
                className={styles.panelLink}
                aria-current={current(n.key)}
              >
                {n.label}
                <span className={styles.panelNum} aria-hidden="true">
                  0{i + 1}
                </span>
              </Link>
            ))}
            <Button href="/contact" size="lg" block className={styles.panelCta}>
              Хамтран ажиллах
            </Button>
          </MenuToggle>
        </div>
      </div>
    </header>
  )
}
