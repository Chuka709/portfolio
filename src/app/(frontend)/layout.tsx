import type { Metadata, Viewport } from 'next'
import React from 'react'

import { manrope, playfair, playfairItalic } from './fonts'
import './tokens.css'

const serverUrl = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'

export const metadata: Metadata = {
  metadataBase: new URL(serverUrl),
  title: { default: 'Chuka', template: '%s · Chuka' },
  description: 'Миний бүтээсэн төслүүд: систем, газрын зураг, тоглоом, ном, контент.',
  // Нээлт хийх хүртэл хайлтын системд индекслүүлэхгүй (6-р шатанд нээнэ).
  robots: { index: false, follow: false },
}

export const viewport: Viewport = {
  themeColor: '#F3F0E8',
}

export default function FrontendLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="mn"
      className={`${playfair.variable} ${playfairItalic.variable} ${manrope.variable}`}
    >
      <body>
        <a className="skip-link" href="#main">
          Үндсэн агуулга руу
        </a>
        <main id="main">{children}</main>
      </body>
    </html>
  )
}
