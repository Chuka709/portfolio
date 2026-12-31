import React from 'react'

import { Button } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { localePath, t, type Locale } from '@/i18n'
import { safeHref } from '@/lib/ui'

import styles from './Header.module.css'
import { LangSwitch } from './LangSwitch'
import { LogoMark } from './Logo'
import { MenuToggle } from './MenuToggle'
import { NAV_ITEMS } from './nav'
import { NavLink } from './NavLink'
import { SearchButton, SearchOpen } from './SearchButton'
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
  /** Сайт доторх хайлтын товч (Ctrl/⌘+K). */
  showSearch?: boolean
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
  showSearch = false,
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
          {showSearch && (
            <SearchButton
              locale={locale}
              labels={d.search}
              className={`${styles.themeButton} ${styles.search}`}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                aria-hidden="true"
                focusable="false"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
            </SearchButton>
          )}
          <ThemeToggle
            labels={{ toDark: d.toDark, toLight: d.toLight }}
            className={styles.themeButton}
          >
            <svg
              className={styles.iconMoon}
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              focusable="false"
            >
              <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
            </svg>
            <svg
              className={styles.iconSun}
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
              focusable="false"
            >
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
            </svg>
          </ThemeToggle>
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
          <MenuToggle
            label={d.mainNav}
            openLabel={d.menuOpen}
            closeLabel={d.menuClose}
            icons={{ open: <Icon name="menu" />, close: <Icon name="close" /> }}
            classNames={{ button: styles.menuButton, panel: styles.panel }}
          >
            {items.map((n, i) => (
              <NavLink key={n.href} href={link(n.href)} className={styles.panelLink}>
                {n.label}
                <span className={styles.panelNum} aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
              </NavLink>
            ))}
            {showSearch && (
              <SearchOpen className={`${styles.panelLink} ${styles.panelSearch}`}>
                {d.search.open}
              </SearchOpen>
            )}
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
