/** Сайтын үндсэн цэс (Header, Footer хоёулаа). */
export const NAV_ITEMS = [
  { key: 'work', label: 'Төслүүд', href: '/work' },
  { key: 'about', label: 'Миний тухай', href: '/about' },
  { key: 'notes', label: 'Тэмдэглэл', href: '/notes' },
  { key: 'contact', label: 'Холбоо барих', href: '/contact' },
] as const

export type NavKey = (typeof NAV_ITEMS)[number]['key'] | 'home'
