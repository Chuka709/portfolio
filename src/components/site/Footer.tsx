import React from 'react'

import { Button } from '@/components/ui/Button'
import { localePath, t, type Locale } from '@/i18n'
import { safeHref } from '@/lib/ui'

import { CopyEmail } from './CopyEmail'
import styles from './Footer.module.css'
import { MotionToggle } from './MotionToggle'
import { NAV_ITEMS } from './nav'
import { ThemeSelect } from './ThemeSelect'

type Props = {
  locale?: Locale
  /** Footer-ийн цэс (CMS-ийн «Цэс» эсвэл кодын анхдагч). */
  items?: readonly { label: string; href: string }[]
  name?: string
  /** SiteSettings.email */
  email?: string | null
  /** SiteSettings.socials (https л харагдана) */
  socials?: { label: string; url: string }[] | null
  location?: string
  coords?: string
}

/** Хөл хэсэг: урилга, цэс, холбоос, байршил, «хөдөлгөөн багасгах» тохиргоо. */
export function Footer({
  locale = 'mn',
  items = NAV_ITEMS,
  name = 'Чука',
  email,
  socials,
  location,
  coords = '47.92°N 106.92°E',
}: Props) {
  const d = t(locale)
  const f = d.footer
  const links = (socials ?? [])
    .map((s) => ({ label: s.label, href: safeHref(s.url) }))
    .filter((s): s is { label: string; href: string } => !!s.href?.startsWith('https://'))
  const year = new Date().getFullYear()

  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.top}>
          <h2 className={styles.title}>
            {f.title1}
            <br />
            <em>{f.title2}</em>
          </h2>
          <div className={styles.ctas}>
            <Button
              href={localePath(locale, '/contact?intent=project')}
              variant="inverse"
              size="lg"
              arrow
            >
              {f.discuss}
            </Button>
            {email && (
              <CopyEmail
                email={email}
                labels={{ copy: f.copyEmail, copied: f.copied }}
                className={styles.copy}
              />
            )}
          </div>
        </div>

        <div className={styles.cols}>
          <nav className={styles.col} aria-labelledby="footer-site">
            <h3 id="footer-site" className={styles.colTitle}>
              {f.site}
            </h3>
            {items.map((n) =>
              /^https:\/\//i.test(n.href) ? (
                <a key={n.href} href={n.href} rel="noopener noreferrer">
                  {n.label}
                </a>
              ) : (
                <a key={n.href} href={localePath(locale, n.href)}>
                  {n.label}
                </a>
              ),
            )}
          </nav>
          {links.length > 0 && (
            <div className={styles.col}>
              <h3 className={styles.colTitle}>{f.links}</h3>
              {links.map((l) => (
                <a key={l.href} href={l.href} rel="noopener noreferrer me">
                  {l.label}
                </a>
              ))}
            </div>
          )}
          <div className={styles.col}>
            <h3 className={styles.colTitle}>{f.location}</h3>
            <span>{location ?? f.place}</span>
            <span className={styles.coords}>{coords}</span>
          </div>
          <div className={styles.col}>
            <h3 className={styles.colTitle}>{f.settings}</h3>
            <ThemeSelect
              labels={{
                legend: f.theme,
                system: f.themeSystem,
                light: f.themeLight,
                dark: f.themeDark,
              }}
              classNames={{ group: styles.segment, option: styles.segmentOption }}
            />
            <MotionToggle
              labels={{ label: f.motion, system: f.motionSystem }}
              className={styles.toggle}
            />
          </div>
        </div>

        <div className={styles.bottom}>
          <span>
            © {year} {name}
          </span>
          <span>{f.builtWith}</span>
        </div>
      </div>
    </footer>
  )
}
