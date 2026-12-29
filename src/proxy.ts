import { NextResponse, type NextRequest } from 'next/server'

import { adminCsp } from './lib/securityHeaders'

/**
 * Админ хэсэгт хүсэлт бүрт шинэ nonce-той CSP. Next.js нь x-nonce-ийг уншиж
 * өөрийн скриптүүдэд автоматаар тавина. API хариунд скрипт ажиллахгүй CSP.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  if (pathname.startsWith('/api')) {
    const res = NextResponse.next()
    res.headers.set(
      'Content-Security-Policy',
      "default-src 'none'; frame-ancestors 'self'; sandbox",
    )
    res.headers.set('X-Robots-Tag', 'noindex')
    return res
  }

  const nonce = Buffer.from(crypto.randomUUID()).toString('base64')
  const csp = adminCsp(nonce)
  const requestHeaders = new Headers(request.headers)
  requestHeaders.set('x-nonce', nonce)
  requestHeaders.set('Content-Security-Policy', csp)

  const res = NextResponse.next({ request: { headers: requestHeaders } })
  res.headers.set('Content-Security-Policy', csp)
  res.headers.set('X-Robots-Tag', 'noindex, nofollow')
  res.headers.set('Cache-Control', 'no-store')
  return res
}

export const config = {
  matcher: ['/admin/:path*', '/api/:path*'],
}
