import React from 'react'

/** Дизайн системийн хуудас өөрийн header, footer-тэй (жишээ болгож харуулна). */
export default function DesignSystemLayout({ children }: { children: React.ReactNode }) {
  return <main id="main">{children}</main>
}
