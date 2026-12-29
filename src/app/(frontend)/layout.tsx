import type { Metadata, Viewport } from 'next'
import { Manrope, Playfair } from 'next/font/google'
import React from 'react'

import './tokens.css'

// Ө, Ү үсэг cyrillic-ext дэд багцад байдаг.
const playfair = Playfair({
  subsets: ['latin', 'cyrillic', 'cyrillic-ext'],
  weight: ['500', '600'],
  style: ['normal', 'italic'],
  display: 'swap',
  variable: '--font-playfair',
})

const manrope = Manrope({
  subsets: ['latin', 'cyrillic', 'cyrillic-ext'],
  display: 'swap',
  variable: '--font-manrope',
})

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
    <html lang="mn" className={`${playfair.variable} ${manrope.variable}`}>
      <body>
        <a className="skip-link" href="#main">
          Үндсэн агуулга руу
        </a>
        <main id="main">{children}</main>
      </body>
    </html>
  )
}
