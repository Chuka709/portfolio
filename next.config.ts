import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

import { baseSecurityHeaders, publicCsp, publicIsolationHeaders } from './src/lib/securityHeaders'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Хуваалцах зургийн фонт (process.cwd()-ээс уншдаг тул trace-д заавал оруулна).
  outputFileTracingIncludes: { '/og/**': ['./src/lib/og/fonts/*.ttf'] },
  reactStrictMode: true,
  images: {
    formats: ['image/avif', 'image/webp'],
    localPatterns: [{ pathname: '/api/media/file/**' }],
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
  experimental: {
    // JS файлуудад integrity hash; CDN дээр өөрчлөгдсөн файлыг хөтөч ажиллуулахгүй.
    sri: { algorithm: 'sha256' },
  },
  async headers() {
    return [
      {
        // Админ ба API-д CSP-г proxy.ts тавина; бусад толгой бүх замд.
        source: '/:path*',
        headers: baseSecurityHeaders,
      },
      {
        source: '/((?!admin|api).*)',
        headers: [
          { key: 'Content-Security-Policy', value: publicCsp() },
          ...publicIsolationHeaders,
        ],
      },
      {
        // Хуваалцах зургийг Facebook, LinkedIn, мессенжер өөр домэйноос харуулдаг.
        source: '/og/:path*',
        headers: [
          { key: 'Cross-Origin-Resource-Policy', value: 'cross-origin' },
          { key: 'X-Robots-Tag', value: 'noindex' },
        ],
      },
    ]
  },
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }
    return webpackConfig
  },
  turbopack: {
    root: path.resolve(dirname),
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
