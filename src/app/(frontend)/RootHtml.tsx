import type { Metadata, Viewport } from 'next'
import React from 'react'

import { t, type Locale } from '@/i18n'
import { ANALYTICS_SCRIPT, analyticsEnabled } from '@/lib/analytics'
import { brandCss } from '@/lib/brand'
import { NAV_LOADER_SCRIPT, SPECULATION_RULES } from '@/lib/navLoader'
import { getBrand } from '@/lib/queries'

import { manrope, playfair, playfairItalic } from './fonts'
import '@/styles/tokens.css'
import '@/styles/base.css'
import '@/styles/motion.css'

/**
 * Нийтийн сайтын <html> (монгол ба англи хоёр root layout хоёулаа). Хэл бүр өөрийн root
 * layout-тай тул <html lang> зөв, хуудас бүр static хэвээр (proxy/middleware хэрэггүй).
 */
const serverUrl = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'

const DEFAULTS: Record<Locale, { title: string; description: string }> = {
  mn: {
    title: 'Chuka',
    description: 'Миний бүтээсэн төслүүд: систем, газрын зураг, тоглоом, ном, контент.',
  },
  en: {
    title: 'Chuka',
    description: 'Projects I have built: systems, maps, games, books and content.',
  },
}

export async function rootMetadata(locale: Locale): Promise<Metadata> {
  const brand = await getBrand(locale)
  const seo = brand?.seo
  const og = seo?.ogImage && typeof seo.ogImage === 'object' ? seo.ogImage : null
  const title = seo?.title || DEFAULTS[locale].title
  // Нээлт хүртэл индекслүүлэхгүй: админ «noindex»-ийг санаатай унтраасан үед л нээгдэнэ.
  const index = seo?.noindex === false
  return {
    metadataBase: new URL(serverUrl),
    title: { default: title, template: `%s · ${title}` },
    description: seo?.description || DEFAULTS[locale].description,
    robots: { index, follow: index },
    openGraph: {
      locale: locale === 'en' ? 'en_US' : 'mn_MN',
      ...(og?.url
        ? { images: [{ url: og.sizes?.og?.url ?? og.url, width: 1200, height: 630, alt: og.alt }] }
        : {}),
    },
  }
}

/**
 * Хадгалсан сонголтыг эхний зурагдалтаас өмнө сэргээнэ (анивчихгүй): өнгөний горим ('theme' =
 * light|dark, байхгүй бол төхөөрөмжийнх) ба хөдөлгөөн ('motion' = reduce). theme.ts, MotionToggle-тэй
 * ижил түлхүүр. Тогтмол мөр, хэрэглэгчийн өгөгдөл орохгүй.
 */
const PREFS_SCRIPT =
  "try{var d=document.documentElement,s=localStorage,t=s.getItem('theme');if(t==='light'||t==='dark')d.dataset.theme=t;if(s.getItem('motion')==='reduce')d.dataset.motion='reduce'}catch(e){}"

export const rootViewport: Viewport = {
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F3F0E8' },
    { media: '(prefers-color-scheme: dark)', color: '#111214' },
  ],
}

export async function RootHtml({
  locale,
  children,
}: {
  locale: Locale
  children: React.ReactNode
}) {
  // Зөвхөн #RRGGBB утгаас бүтсэн CSS (brandCss шүүнэ); өөрчлөөгүй бол хоосон.
  const css = brandCss((await getBrand(locale))?.colors)
  const d = t(locale)
  return (
    <html
      lang={d.htmlLang}
      className={`${playfair.variable} ${playfairItalic.variable} ${manrope.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: PREFS_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: NAV_LOADER_SCRIPT }} />
        <script type="speculationrules" dangerouslySetInnerHTML={{ __html: SPECULATION_RULES }} />
        {analyticsEnabled() && <script dangerouslySetInnerHTML={{ __html: ANALYTICS_SCRIPT }} />}
        {css && <style dangerouslySetInnerHTML={{ __html: css }} />}
      </head>
      <body>
        <a className="skip-link" href="#main">
          {d.skip}
        </a>
        {children}
        <div className="nav-loader" aria-hidden="true">
          <svg viewBox="0 0 32 32" focusable="false">
            <rect width="32" height="32" rx="9" className="nav-loader-bg" />
            <path
              d="M8 23.5v-7l4.3-6 3.7 5 3.7-5 4.3 6v7"
              pathLength={100}
              className="nav-loader-line"
            />
            <circle cx="24.6" cy="7.6" r="2.5" className="nav-loader-sun" />
          </svg>
        </div>
      </body>
    </html>
  )
}
