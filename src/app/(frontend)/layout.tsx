import type { Metadata, Viewport } from 'next'
import React from 'react'

import { manrope, playfair, playfairItalic } from './fonts'
import '@/styles/tokens.css'
import '@/styles/base.css'
import '@/styles/motion.css'

const serverUrl = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'

export const metadata: Metadata = {
  metadataBase: new URL(serverUrl),
  title: { default: 'Chuka', template: '%s · Chuka' },
  description: 'Миний бүтээсэн төслүүд: систем, газрын зураг, тоглоом, ном, контент.',
  // Нээлт хийх хүртэл хайлтын системд индекслүүлэхгүй (6-р шатанд нээнэ).
  robots: { index: false, follow: false },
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

export default function FrontendLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="mn"
      className={`${playfair.variable} ${playfairItalic.variable} ${manrope.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: PREFS_SCRIPT }} />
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
