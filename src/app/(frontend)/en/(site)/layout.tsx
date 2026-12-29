import React from 'react'

import { SiteShell } from '@/views/SiteShell'

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return <SiteShell locale="en">{children}</SiteShell>
}
