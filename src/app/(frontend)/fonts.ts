import localFont from 'next/font/local'

/**
 * Фонтыг Монгол кирилл (Ө, Ү орно) + Латин үсгээр багасгаж өөрийн домэйноос өгнө.
 * Урьдчилан ачаалах нь 2 файл (~89 KB): Manrope (бичвэр), Playfair (гарчиг).
 * Налуу Playfair зөвхөн онцлох үгэнд тул урьдчилан ачаалахгүй.
 * Дахин үүсгэх: scripts/fonts/subset.py
 */
export const manrope = localFont({
  src: [{ path: './fonts/manrope-var.woff2', weight: '400 600', style: 'normal' }],
  variable: '--font-manrope',
  display: 'swap',
  preload: true,
  fallback: ['system-ui', 'Segoe UI', 'Arial', 'sans-serif'],
  adjustFontFallback: 'Arial',
})

export const playfair = localFont({
  src: [{ path: './fonts/playfair-var.woff2', weight: '500 600', style: 'normal' }],
  variable: '--font-playfair',
  display: 'swap',
  preload: true,
  fallback: ['Georgia', 'Times New Roman', 'serif'],
  adjustFontFallback: 'Times New Roman',
})

export const playfairItalic = localFont({
  src: [{ path: './fonts/playfair-italic-500.woff2', weight: '500', style: 'italic' }],
  variable: '--font-playfair-italic',
  display: 'swap',
  preload: false,
  fallback: ['Georgia', 'Times New Roman', 'serif'],
  adjustFontFallback: 'Times New Roman',
})
