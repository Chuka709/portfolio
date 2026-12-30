import React from 'react'

import { Button } from '@/components/ui/Button'
import { localePath, t, type Locale } from '@/i18n'
import { safeHref } from '@/lib/ui'

import styles from './Header.module.css'
import { LangSwitch } from './LangSwitch'
import { LogoMark } from './Logo'
import { MenuToggle } from './MenuToggle'
import { NAV_ITEMS } from './nav'
import { NavLink } from './NavLink'
import { ThemeToggle } from './ThemeToggle'

type Item = { label: string; href: string }

type Props = {
  locale?: Locale
  /** Цэс (CMS-ийн «Цэс» эсвэл кодын анхдагч). Дотоод замыг хэлээр нь угтварлана. */
  items?: readonly Item[]
  /** Header-ийн товч. */
  cta?: Item
  name?: string
  role?: string
  /** Нөгөө хэлний товч (EN / MN). */
  showLangSwitch?: boolean
  /** Хоёр хэлээр байгаа замууд: орчуулаагүй хуудаснаас 404 руу хөтлөхгүй. */
  langAvailable?: readonly string[]
}

/**
 * Толгой хэсэг: ≥1120px-д бүтэн цэс + товч, түүнээс бага үед цэсний товч.
 * Server Component; зөвхөн цэсний товч, горим, идэвхтэй цэс, хэл солих нь client (жижиг).
 */
export function Header({
  locale = 'mn',
  items = NAV_ITEMS,
  cta,
  name = 'Чука',
  role,
  showLangSwitch = false,
  langAvailable,
}: Props) {
  const d = t(locale)
  const link = (href: string) => localePath(locale, href)
  const button = cta ?? { label: d.cta, href: '/contact' }
  const ctaHref = safeHref(link(button.href))
  const other = locale === 'en' ? 'mn' : 'en'

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <a href={link('/')} className={styles.brand} aria-label={d.homeAria(name, role ?? d.role)}>
          <LogoMark />
          <span className={styles.brandText} aria-hidden="true">
            <span className={styles.brandName}>{name}</span>
            <span className={styles.brandRole}>{role ?? d.role}</span>
          </span>
        </a>

        <nav className={styles.nav} aria-label={d.mainNav}>
          {items.map((n) => (
            <NavLink key={n.href} href={link(n.href)} className={styles.navLink}>
              {n.label}
            </NavLink>
          ))}
        </nav>

        <div className={styles.actions}>
          <ThemeToggle labels={{ toDark: d.toDark, toLight: d.toLight }} />
          {showLangSwitch && (
            <LangSwitch
              to={other}
              label={d.langSwitch.label}
              aria={d.langSwitch.aria}
              className={styles.lang}
              available={langAvailable}
            />
          )}
          {ctaHref && (
            <Button href={ctaHref} className={styles.cta}>
              {button.label}
            </Button>
          )}
          <MenuToggle label={d.mainNav} openLabel={d.menuOpen} closeLabel={d.menuClose}>
            {items.map((n, i) => (
              <NavLink key={n.href} href={link(n.href)} className={styles.panelLink}>
                {n.label}
                <span className={styles.panelNum} aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
              </NavLink>
            ))}
            {ctaHref && (
              <Button href={ctaHref} size="lg" block className={styles.panelCta}>
                {button.label}
              </Button>
            )}
          </MenuToggle>
        </div>
      </div>
    </header>
  )
}
