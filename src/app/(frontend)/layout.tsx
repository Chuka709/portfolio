import type { Metadata, Viewport } from 'next'
import React from 'react'

import { brandCss } from '@/lib/brand'
import { getBrand } from '@/lib/queries'

import { manrope, playfair, playfairItalic } from './fonts'
import '@/styles/tokens.css'
import '@/styles/base.css'
import '@/styles/motion.css'

const serverUrl = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'

const DEFAULT_TITLE = 'Chuka'
const DEFAULT_DESCRIPTION = 'Миний бүтээсэн төслүүд: систем, газрын зураг, тоглоом, ном, контент.'

export async function generateMetadata(): Promise<Metadata> {
  const brand = await getBrand()
  const seo = brand?.seo
  const og = seo?.ogImage && typeof seo.ogImage === 'object' ? seo.ogImage : null
  const title = seo?.title || DEFAULT_TITLE
  // Нээлт хүртэл индекслүүлэхгүй: админ «noindex»-ийг санаатай унтраасан үед л нээгдэнэ.
  const index = seo?.noindex === false
  return {
    metadataBase: new URL(serverUrl),
    title: { default: title, template: `%s · ${title}` },
    description: seo?.description || DEFAULT_DESCRIPTION,
    robots: { index, follow: index },
    openGraph: og?.url
      ? { images: [{ url: og.sizes?.og?.url ?? og.url, width: 1200, height: 630, alt: og.alt }] }
      : undefined,
  }
}

/**
 * Хадгалсан сонголтыг эхний зурагдалтаас өмнө сэргээнэ (анивчихгүй): өнгөний горим ('theme' =
 * light|dark, байхгүй бол төхөөрөмжийнх) ба хөдөлгөөн ('motion' = reduce). theme.ts, MotionToggle-тэй
 * ижил түлхүүр. Тогтмол мөр, хэрэглэгчийн өгөгдөл орохгүй.
 */
const PREFS_SCRIPT =
  "try{var d=document.documentElement,s=localStorage,t=s.getItem('theme');if(t==='light'||t==='dark')d.dataset.theme=t;if(s.getItem('motion')==='reduce')d.dataset.motion='reduce'}catch(e){}"

export const viewport: Viewport = {
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F3F0E8' },
    { media: '(prefers-color-scheme: dark)', color: '#111214' },
  ],
}

export default async function FrontendLayout({ children }: { children: React.ReactNode }) {
  // Зөвхөн #RRGGBB утгаас бүтсэн CSS (brandCss шүүнэ); өөрчлөөгүй бол хоосон.
  const css = brandCss((await getBrand())?.colors)
  return (
    <html
      lang="mn"
      className={`${playfair.variable} ${playfairItalic.variable} ${manrope.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: PREFS_SCRIPT }} />
        {css && <style dangerouslySetInnerHTML={{ __html: css }} />}
      </head>
      <body>
        <a className="skip-link" href="#main">
          Үндсэн агуулга руу
        </a>
        <main id="main">{children}</main>
      </body>
    </html>
  )
}
