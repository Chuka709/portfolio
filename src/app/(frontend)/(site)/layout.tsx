import React from 'react'

import { Footer } from '@/components/site/Footer'
import { Header } from '@/components/site/Header'
import { getSiteChrome } from '@/lib/site'

/** Нийтийн хуудсуудын header, footer: админы «Цэс», «Сайтын тохиргоо»-оос (static, tag-аар шинэчлэгдэнэ). */
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const site = await getSiteChrome('mn')
  return (
    <>
      <Header items={site.header} cta={site.headerCta} name={site.siteName} />
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <Footer items={site.footer} name={site.siteName} email={site.email} socials={site.socials} />
    </>
  )
}
