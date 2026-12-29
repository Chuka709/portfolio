import type { Metadata } from 'next'
import React from 'react'

import { RootHtml, rootMetadata, rootViewport } from '../RootHtml'

/** Монгол (анхдагч) хувилбарын root layout: угтваргүй зам. */
export const viewport = rootViewport

export function generateMetadata(): Promise<Metadata> {
  return rootMetadata('mn')
}

export default function MnRootLayout({ children }: { children: React.ReactNode }) {
  return <RootHtml locale="mn">{children}</RootHtml>
}
