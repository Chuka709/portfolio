import type { Metadata } from 'next'
import React from 'react'

import { INTENT_VALUES } from '@/lib/inquiryLimits'
import { pageMetadata } from '@/lib/metadata'
import { getPublishedPage, getSiteChrome } from '@/lib/site'
import { safeHref } from '@/lib/ui'

import styles from './contact.module.css'
import { ContactForm } from './ContactForm'

/** Static + ISR; маягт нь server action (хуудас static хэвээр). */
export const revalidate = 86400

const INTENTS: Record<(typeof INTENT_VALUES)[number], { label: string; hint: string }> = {
  job: { label: 'Ажлын санал', hint: 'Баг, байгууллагад нэгдэх' },
  project: { label: 'Төсөл захиалах', hint: 'Вэб, систем, газрын зураг' },
  partner: { label: 'Хамтран бүтээх', hint: 'Бүтээгдэхүүн, түншлэл' },
  hi: { label: 'Зүгээр мэндлэх', hint: 'Асуулт, санал' },
}

/** Зорилго: анхдагч сонголтгүй (дизайны шүүмж). Сервер render хийнэ. */
function IntentField() {
  return (
    <fieldset className={styles.intents}>
      <legend className={styles.legend}>Ямар зорилгоор холбогдож байна вэ?</legend>
      <div className={styles.intentGrid}>
        {INTENT_VALUES.map((value) => (
          <label key={value} className={styles.intent}>
            <input type="radio" name="intent" value={value} required />
            <span className={styles.intentLabel}>{INTENTS[value].label}</span>
            <span className={styles.intentHint}>{INTENTS[value].hint}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

const TITLE = 'Холбоо барих'
const DESCRIPTION = 'Санал, асуулт, хамтын ажиллагааны санаагаа бичээрэй.'

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata({ title: TITLE, description: DESCRIPTION, path: '/contact' })
}

async function privacyHref(): Promise<string | undefined> {
  try {
    return (await getPublishedPage('privacy', 'mn')) ? '/privacy' : undefined
  } catch {
    return undefined
  }
}

export default async function ContactPage() {
  const [site, privacy] = await Promise.all([getSiteChrome('mn'), privacyHref()])
  const socials = site.socials
    .map((s) => ({ label: s.label, href: safeHref(s.url) }))
    .filter((s): s is { label: string; href: string } => !!s.href?.startsWith('https://'))

  return (
    <div className={`wrap ${styles.page}`}>
      <div className={styles.intro}>
        <p className="eyebrow">Холбоо барих</p>
        <h1 className={`display ${styles.title} rise-t`}>
          Юу <em>бүтээх</em> вэ?
        </h1>
        <p className="lead">{DESCRIPTION}</p>
        {(site.email || socials.length > 0) && (
          <ul className={styles.links}>
            {site.email && (
              <li>
                <a href={`mailto:${site.email}`}>
                  <span>{site.email}</span>
                  <span className={styles.linkKind}>Имэйл ↗</span>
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
        <p className={styles.place}>Улаанбаатар · UTC+8</p>
      </div>
      <ContactForm intents={<IntentField />} privacyHref={privacy} />
    </div>
  )
}
