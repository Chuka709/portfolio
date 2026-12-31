import React from 'react'

import { Footer } from '@/components/site/Footer'
import { Header } from '@/components/site/Header'
import type { Locale } from '@/i18n'
import { getSiteChrome } from '@/lib/site'
import { getLocalizedPaths } from '@/lib/sitemapData'

/**
 * Хоёр хэлээр хоёулаа нийтлэгдсэн замууд (угтваргүй). Зөвхөн нэг хэлээр байгаа зүйл нөгөө хэлний
 * хуудсанд (RSC өгөгдөлд ч) гарахгүй. DB түр алга бол undefined: хэл солих товч хуучнаар ажиллана.
 */
async function getTranslatedPaths(): Promise<string[] | undefined> {
  try {
    const [mn, en] = await Promise.all([getLocalizedPaths('mn'), getLocalizedPaths('en')])
    const inEn = new Set(en)
    return mn.filter((p) => inEn.has(p))
  } catch {
    return undefined
  }
}

/** Нийтийн хуудсуудын header, footer: админы «Цэс», «Сайтын тохиргоо»-оос (static, tag-аар шинэчлэгдэнэ). */
export async function SiteShell({
  locale,
  children,
}: {
  locale: Locale
  children: React.ReactNode
}) {
  const [site, langAvailable] = await Promise.all([getSiteChrome(locale), getTranslatedPaths()])
  return (
    <>
      <Header
        locale={locale}
        items={site.header}
        cta={site.headerCta}
        name={site.siteName}
        showLangSwitch
        showSearch
        langAvailable={langAvailable}
      />
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <Footer
        locale={locale}
        items={site.footer}
        name={site.siteName}
        email={site.email}
        socials={site.socials}
      />
    </>
  )
}
