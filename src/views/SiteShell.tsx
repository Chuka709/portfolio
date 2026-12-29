import React from 'react'

import { Footer } from '@/components/site/Footer'
import { Header } from '@/components/site/Header'
import type { Locale } from '@/i18n'
import { getSiteChrome } from '@/lib/site'

/** Нийтийн хуудсуудын header, footer: админы «Цэс», «Сайтын тохиргоо»-оос (static, tag-аар шинэчлэгдэнэ). */
export async function SiteShell({
  locale,
  children,
}: {
  locale: Locale
  children: React.ReactNode
}) {
  const site = await getSiteChrome(locale)
  return (
    <>
      <Header
        locale={locale}
        items={site.header}
        cta={site.headerCta}
        name={site.siteName}
        showLangSwitch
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
