import React from 'react'

import { Button } from '@/components/ui/Button'
import { safeHref } from '@/lib/ui'

import { CopyEmail } from './CopyEmail'
import styles from './Footer.module.css'
import { MotionToggle } from './MotionToggle'
import { NAV_ITEMS } from './nav'
import { ThemeSelect } from './ThemeSelect'

type Props = {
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
  items = NAV_ITEMS,
  name = 'Чука',
  email,
  socials,
  location = 'Улаанбаатар, Монгол',
  coords = '47.92°N 106.92°E',
}: Props) {
  const links = (socials ?? [])
    .map((s) => ({ label: s.label, href: safeHref(s.url) }))
    .filter((s): s is { label: string; href: string } => !!s.href?.startsWith('https://'))
  const year = new Date().getFullYear()

  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.top}>
          <h2 className={styles.title}>
            Хамтдаа
            <br />
            <em>бүтээе.</em>
          </h2>
          <div className={styles.ctas}>
            <Button href="/contact?intent=project" variant="inverse" size="lg" arrow>
              Төсөл ярилцах
            </Button>
            {email && <CopyEmail email={email} />}
          </div>
        </div>

        <div className={styles.cols}>
          <nav className={styles.col} aria-labelledby="footer-site">
            <h3 id="footer-site" className={styles.colTitle}>
              САЙТ
            </h3>
            {items.map((n) =>
              /^https:\/\//i.test(n.href) ? (
                <a key={n.href} href={n.href} rel="noopener noreferrer">
                  {n.label}
                </a>
              ) : (
                <a key={n.href} href={n.href}>
                  {n.label}
                </a>
              ),
            )}
          </nav>
          {links.length > 0 && (
            <div className={styles.col}>
              <h3 className={styles.colTitle}>ХОЛБООС</h3>
              {links.map((l) => (
                <a key={l.href} href={l.href} rel="noopener noreferrer me">
                  {l.label}
                </a>
              ))}
            </div>
          )}
          <div className={styles.col}>
            <h3 className={styles.colTitle}>БАЙРШИЛ</h3>
            <span>{location}</span>
            <span className={styles.coords}>{coords}</span>
          </div>
          <div className={styles.col}>
            <h3 className={styles.colTitle}>ТОХИРГОО</h3>
            <ThemeSelect />
            <MotionToggle />
          </div>
        </div>

        <div className={styles.bottom}>
          <span>
            © {year} {name}
          </span>
          <span>Next.js · Supabase · Payload дээр бүтээв</span>
        </div>
      </div>
    </footer>
  )
}
