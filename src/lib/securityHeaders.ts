/**
 * HTTP аюулгүй байдлын толгойнууд. next.config.ts болон proxy.ts хоёулаа эндээс авна.
 *
 * Нийтийн хуудас: static (CDN кэштэй) байлгахын тулд nonce хэрэглэхгүй. Next.js-ийн
 * inline скриптэд 'unsafe-inline' шаардлагатай; гадны скрипт, хэрэглэгчийн HTML огт
 * render хийхгүй тул эрсдэлийг хязгаарласан. JS файлууд SRI (integrity)-тэй.
 * Админ (/admin): динамик хуудас тул proxy.ts хүсэлт бүрт nonce-той хатуу CSP тавина.
 */
const isProd = process.env.NODE_ENV === 'production'

export function publicCsp(): string {
  const directives: Record<string, string[]> = {
    'default-src': ["'self'"],
    'script-src': ["'self'", "'unsafe-inline'", ...(isProd ? [] : ["'unsafe-eval'"])],
    'style-src': ["'self'", "'unsafe-inline'"],
    'img-src': ["'self'", 'data:', 'blob:'],
    'font-src': ["'self'"],
    'connect-src': ["'self'", ...(isProd ? [] : ['ws:'])],
    'media-src': ["'self'"],
    'frame-src': ["'self'"],
    'frame-ancestors': ["'self'"],
    'object-src': ["'none'"],
    'base-uri': ["'self'"],
    'form-action': ["'self'"],
    'manifest-src': ["'self'"],
    'worker-src': ["'self'", 'blob:'],
  }
  const csp = Object.entries(directives).map(([k, v]) => `${k} ${v.join(' ')}`)
  if (isProd) csp.push('upgrade-insecure-requests')
  return csp.join('; ')
}

export function adminCsp(nonce: string): string {
  const directives: Record<string, string[]> = {
    'default-src': ["'self'"],
    'script-src': [
      "'self'",
      `'nonce-${nonce}'`,
      "'strict-dynamic'",
      ...(isProd ? [] : ["'unsafe-eval'"]),
    ],
    'style-src': ["'self'", "'unsafe-inline'"],
    'img-src': ["'self'", 'data:', 'blob:'],
    'font-src': ["'self'", 'data:'],
    'connect-src': ["'self'", ...(isProd ? [] : ['ws:'])],
    'media-src': ["'self'", 'blob:'],
    'frame-src': ["'self'"],
    'frame-ancestors': ["'self'"],
    'object-src': ["'none'"],
    'base-uri': ["'self'"],
    'form-action': ["'self'"],
    'worker-src': ["'self'", 'blob:'],
  }
  const csp = Object.entries(directives).map(([k, v]) => `${k} ${v.join(' ')}`)
  if (isProd) csp.push('upgrade-insecure-requests')
  return csp.join('; ')
}

/**
 * Нийтийн хуудас зөвхөн өөрийн домэйны файл ачаалдаг (CSP-тэй адил) тул бусдаас тусгаарлана
 * (Spectre-ийн эсрэг). Админд Payload-ийн хэрэгслүүдийг эвдэхгүйн тулд тавихгүй.
 */
export const publicIsolationHeaders: { key: string; value: string }[] = [
  { key: 'Cross-Origin-Embedder-Policy', value: 'require-corp' },
]

export const baseSecurityHeaders: { key: string; value: string }[] = [
  ...(isProd
    ? [{ key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' }]
    : []),
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()',
  },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  // Бусад сайт манай файлыг (зураг, скрипт) өөрийн хуудсанд оруулж чадахгүй.
  { key: 'Cross-Origin-Resource-Policy', value: 'same-origin' },
  { key: 'X-DNS-Prefetch-Control', value: 'on' },
]
