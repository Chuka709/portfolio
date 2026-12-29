import type { Metadata } from 'next'
import React from 'react'

import { RootHtml, rootMetadata, rootViewport } from '../RootHtml'

/** Англи хувилбарын root layout: /en угтвартай, html lang="en". */
export const viewport = rootViewport

export function generateMetadata(): Promise<Metadata> {
  return rootMetadata('en')
}

export default function EnRootLayout({ children }: { children: React.ReactNode }) {
  return <RootHtml locale="en">{children}</RootHtml>
}
