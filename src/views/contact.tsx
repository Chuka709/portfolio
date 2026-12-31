import type { Metadata } from 'next'
import React from 'react'

import { localePath, t, type Locale } from '@/i18n'
import { INTENT_VALUES } from '@/lib/inquiryLimits'
import { pageMetadata } from '@/lib/metadata'
import { ogPath } from '@/lib/og/path'
import { getPublishedPage, getSiteChrome } from '@/lib/site'
import { safeHref } from '@/lib/ui'

import styles from './contact.module.css'
import { ContactForm } from './ContactForm'

/** Зорилго: анхдагч сонголтгүй (дизайны шүүмж). Сервер render хийнэ. */
function IntentField({ locale }: { locale: Locale }) {
  const c = t(locale).contact
  return (
    <fieldset className={styles.intents}>
      <legend className={styles.legend}>{c.intentLegend}</legend>
      <div className={styles.intentGrid}>
        {INTENT_VALUES.map((value) => (
          <label key={value} className={styles.intent}>
            <input type="radio" name="intent" value={value} required />
            <span className={styles.intentLabel}>{c.intents[value].label}</span>
            <span className={styles.intentHint}>{c.intents[value].hint}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

/** Static + ISR; маягт нь server action (хуудас static хэвээр). */
export function contactMetadata(locale: Locale): Promise<Metadata> {
  const c = t(locale).contact
  return pageMetadata({
    locale,
    title: c.metaTitle,
    description: c.description,
    path: localePath(locale, '/contact'),
    card: ogPath(locale, 'contact'),
    languages: { mn: '/contact', en: '/en/contact' },
  })
}

async function privacyHref(locale: Locale): Promise<string | undefined> {
  try {
    return (await getPublishedPage('privacy', locale)) ? localePath(locale, '/privacy') : undefined
  } catch {
    return undefined
  }
}

export async function ContactView({ locale }: { locale: Locale }) {
  const d = t(locale)
  const c = d.contact
  const [site, privacy] = await Promise.all([getSiteChrome(locale), privacyHref(locale)])
  const socials = site.socials
    .map((s) => ({ label: s.label, href: safeHref(s.url) }))
    .filter((s): s is { label: string; href: string } => !!s.href?.startsWith('https://'))

  return (
    <div className={`wrap ${styles.page}`}>
      <div className={styles.intro}>
        <p className="eyebrow">{c.eyebrow}</p>
        <h1 className={`display ${styles.title} rise-t`}>
          {c.title1} <em>{c.title2}</em>
          {c.title3}
        </h1>
        <p className="lead">{c.description}</p>
        {(site.email || socials.length > 0) && (
          <ul className={styles.links}>
            {site.email && (
              <li>
                <a href={`mailto:${site.email}`}>
                  <span>{site.email}</span>
                  <span className={styles.linkKind}>{c.email} ↗</span>
                </a>
              </li>
            )}
            {socials.map((s) => (
              <li key={s.href}>
                <a href={s.href} rel="noopener noreferrer me">
                  <span>{s.label}</span>
                  <span className={styles.linkKind}>↗</span>
                </a>
              </li>
            ))}
          </ul>
        )}
        <p className={styles.place}>{c.place}</p>
      </div>
      <ContactForm
        intents={<IntentField locale={locale} />}
        privacyHref={privacy}
        text={{
          locale,
          ...c.form,
          optional: d.optional,
          honeypot: d.honeypot,
          privacy: c.privacy,
        }}
      />
    </div>
  )
}
