import React from 'react'

import { Button } from '@/components/ui/Button'
import { safeHref } from '@/lib/ui'

import styles from './Header.module.css'
import { LogoMark } from './Logo'
import { MenuToggle } from './MenuToggle'
import { NAV_ITEMS } from './nav'
import { NavLink } from './NavLink'
import { ThemeToggle } from './ThemeToggle'

type Item = { label: string; href: string }

type Props = {
  /** Цэс (CMS-ийн «Цэс» эсвэл кодын анхдагч). */
  items?: readonly Item[]
  /** Header-ийн товч. */
  cta?: Item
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
  items = NAV_ITEMS,
  cta = { label: 'Хамтран ажиллах', href: '/contact' },
  name = 'Чука',
  role = 'хөгжүүлэгч',
  altLangHref,
}: Props) {
  const lang = safeHref(altLangHref)
  const ctaHref = safeHref(cta.href)

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <a href="/" className={styles.brand} aria-label={`${name}, нүүр хуудас`}>
          <LogoMark />
          <span className={styles.brandText} aria-hidden="true">
            <span className={styles.brandName}>{name}</span>
            <span className={styles.brandRole}>{role}</span>
          </span>
        </a>

        <nav className={styles.nav} aria-label="Үндсэн цэс">
          {items.map((n) => (
            <NavLink key={n.href} href={n.href} className={styles.navLink}>
              {n.label}
            </NavLink>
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
          {ctaHref && (
            <Button href={ctaHref} className={styles.cta}>
              {cta.label}
            </Button>
          )}
          <MenuToggle>
            {items.map((n, i) => (
              <NavLink key={n.href} href={n.href} className={styles.panelLink}>
                {n.label}
                <span className={styles.panelNum} aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
              </NavLink>
            ))}
            {ctaHref && (
              <Button href={ctaHref} size="lg" block className={styles.panelCta}>
                {cta.label}
              </Button>
            )}
          </MenuToggle>
        </div>
      </div>
    </header>
  )
}
