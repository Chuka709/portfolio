/**
 * Хоёр хэл: монгол (анхдагч, угтваргүй зам) ба англи (/en/...). Энд зөвхөн серверийн
 * бүрэлдэхүүн хэрэглэх текст; клиент бүрэлдэхүүнд хэрэгтэй хэдэн үгийг prop-оор дамжуулна.
 */
import type { Locale } from '@/lib/pagePaths'

export type { Locale } from '@/lib/pagePaths'

/** Дотоод замыг тухайн хэлний зам болгоно: '/work' → '/en/work' (en). Гадаад холбоосыг хэвээр. */
export function localePath(locale: Locale, path: string): string {
  if (locale !== 'en' || !path.startsWith('/') || path.startsWith('//')) return path
  if (
    path === '/en' ||
    path.startsWith('/en/') ||
    path.startsWith('/en?') ||
    path.startsWith('/en#')
  )
    return path
  if (path === '/') return '/en'
  return `/en${path}`
}

/** Нөгөө хэлний зам: '/en/work' ↔ '/work'. */
export function otherLocalePath(locale: Locale, path: string): string {
  if (locale === 'en') {
    const rest = path.replace(/^\/en(?=\/|$)/, '')
    return rest || '/'
  }
  return localePath('en', path)
}

const mn = {
  htmlLang: 'mn',
  dateLocale: 'mn-MN',
  skip: 'Үндсэн агуулга руу',
  home: 'Нүүр',
  // Харагдах бичиг (нэр, үүрэг) нэрийн эхэнд байна (WCAG 2.5.3 «Label in Name»).
  homeAria: (name: string, role: string) => `${name} ${role}, нүүр хуудас`,
  role: 'хөгжүүлэгч',
  mainNav: 'Үндсэн цэс',
  cta: 'Хамтран ажиллах',
  menuOpen: 'Цэс нээх',
  menuClose: 'Цэс хаах',
  toDark: 'Бараан горим руу шилжих',
  toLight: 'Цайвар горим руу шилжих',
  langSwitch: { label: 'EN', aria: 'EN, English version', hrefLang: 'en' },
  footer: {
    title1: 'Хамтдаа',
    title2: 'бүтээе.',
    discuss: 'Төсөл ярилцах',
    copyEmail: 'Имэйл хуулах',
    copied: 'Хуулсан',
    site: 'САЙТ',
    links: 'ХОЛБООС',
    location: 'БАЙРШИЛ',
    settings: 'ТОХИРГОО',
    place: 'Улаанбаатар, Монгол',
    builtWith: 'Next.js · Supabase · Payload дээр бүтээв',
    theme: 'Өнгөний горим',
    themeSystem: 'Систем',
    themeLight: 'Цайвар',
    themeDark: 'Бараан',
    motion: 'Хөдөлгөөнийг багасгах',
    motionSystem: '(төхөөрөмжийн тохиргоогоор аль хэдийн асаалттай)',
  },
  filter: { label: 'Ангиллаар шүүх', all: 'Бүгд', shown: '{n} {noun} харагдаж байна' },
  view: { label: 'Харагдах байдал', cards: 'Карт', list: 'Жагсаалт' },
  minutes: (n: number) => `${n} мин`,
  readMinutes: (n: number) => `${n} мин унших`,
  optional: '(заавал биш)',
  honeypot: 'Энэ талбарыг хоосон үлдээнэ үү',
  breadcrumb: 'Замын мөр',
  notFound: {
    meta: 'Хуудас олдсонгүй',
    title1: 'Энэ хуудас',
    title2: 'олдсонгүй',
    text: 'Холбоос хуучирсан эсвэл буруу бичигдсэн байж магадгүй.',
    other: '',
  },
  blocks: {
    noFeatured: 'Нийтлэгдсэн онцлох төсөл алга.',
    map: {
      aria: 'Төслүүдийг газрын зураг дээрх дугаартай цэгээр харуулсан хэв маяг',
      badge: 'Төслийн газрын зураг',
      legend: 'Ангиллууд',
    },
  },
  work: {
    title: 'Төслүүд',
    description: 'Систем, газрын зураг, тоглоом, ном, контент: миний бүтээсэн бүх төсөл ангиллаар.',
    empty: 'Нийтлэгдсэн төсөл одоогоор алга.',
    noun: 'төсөл',
  },
  case: {
    notFound: 'Төсөл олдсонгүй',
    brief: 'Товч',
    audience: 'Хэнд',
    solved: 'Юу шийдсэн',
    myPart: 'Миний хэсэг',
    role: 'Миний үүрэг',
    team: 'Баг',
    period: 'Хугацаа',
    stack: 'Стек',
    links: 'Холбоос',
    demo: 'Демо',
    code: 'Код',
    now: 'одоо',
    toc: 'Энэ хуудсанд',
    tocTitle: 'Агуулга',
    problem: 'Асуудал',
    solution: 'Шийдэл',
    features: 'Гол боломжууд',
    arch: 'Архитектур',
    screens: 'Дэлгэцүүд',
    resultsLessons: 'Үр дүн ба сургамж',
    lessons: 'Сургамж',
    related: 'Холбоотой тэмдэглэл',
    ctaTitle: 'Ийм төсөл хийлгэх үү?',
    ctaText: 'Хэрэгцээгээ товч бичээрэй, хамтдаа шийдлээ тодорхойлъё.',
    ctaButton: 'Төсөл ярилцах',
    others: 'Бусад төсөл',
    category: (name: string) => `Ангилал · ${name}`,
    allInCategory: (n: number, name: string) => `Бүх ${n} төсөл: ${name}`,
    allProjects: 'Бүх төсөл',
    next: (n: string) => `Дараах · ${n} →`,
  },
  notes: {
    eyebrow: 'Тэмдэглэл',
    title: 'Бүтээх явцын тэмдэглэл',
    metaTitle: 'Тэмдэглэл',
    description: 'Төсөл бүр дээр юу сурсан, ямар шийдэл гаргасан тухай богино тэмдэглэлүүд.',
    empty: 'Нийтлэгдсэн тэмдэглэл одоогоор алга.',
    noun: 'тэмдэглэл',
    notFound: 'Тэмдэглэл олдсонгүй',
    relatedProject: 'Холбоотой төсөл',
    all: '← Бүх тэмдэглэл',
  },
  contact: {
    eyebrow: 'Холбоо барих',
    metaTitle: 'Холбоо барих',
    title1: 'Юу',
    title2: 'бүтээх',
    title3: ' вэ?',
    description: 'Санал, асуулт, хамтын ажиллагааны санаагаа бичээрэй.',
    email: 'Имэйл',
    place: 'Улаанбаатар · UTC+8',
    intentLegend: 'Ямар зорилгоор холбогдож байна вэ?',
    intents: {
      job: { label: 'Ажлын санал', hint: 'Баг, байгууллагад нэгдэх' },
      project: { label: 'Төсөл захиалах', hint: 'Вэб, систем, газрын зураг' },
      partner: { label: 'Хамтран бүтээх', hint: 'Бүтээгдэхүүн, түншлэл' },
      hi: { label: 'Зүгээр мэндлэх', hint: 'Асуулт, санал' },
    },
    privacy: 'Нууцлалын бодлого',
    form: {
      name: 'Нэр',
      email: 'Имэйл',
      budget: 'Төсөв, хугацаа',
      budgetHint: 'Жишээ нь: 3 сарын дотор, ойролцоо төсөв',
      message: 'Мессеж',
      consent: 'Мэдээллийг зөвхөн хариу өгөхөд ашиглахыг зөвшөөрч байна.',
      sending: 'Илгээж байна…',
      submit: 'Хүсэлт илгээх',
      note: 'Мэдээллийг зөвхөн хариу өгөхөд ашиглана.',
      sentTitle: 'Баярлалаа! Таны хүсэлтийг хүлээж авлаа.',
      sentText: 'Удахгүй имэйлээр хариу бичнэ.',
    },
  },
}

export type Dict = typeof mn

const en: Dict = {
  htmlLang: 'en',
  dateLocale: 'en-GB',
  skip: 'Skip to content',
  home: 'Home',
  homeAria: (name: string, role: string) => `${name} ${role}, home`,
  role: 'developer',
  mainNav: 'Main menu',
  cta: 'Work with me',
  menuOpen: 'Open menu',
  menuClose: 'Close menu',
  toDark: 'Switch to dark mode',
  toLight: 'Switch to light mode',
  langSwitch: { label: 'MN', aria: 'MN, Монгол хувилбар', hrefLang: 'mn' },
  footer: {
    title1: "Let's build",
    title2: 'together.',
    discuss: 'Discuss a project',
    copyEmail: 'Copy email',
    copied: 'Copied',
    site: 'SITE',
    links: 'LINKS',
    location: 'LOCATION',
    settings: 'SETTINGS',
    place: 'Ulaanbaatar, Mongolia',
    builtWith: 'Built with Next.js · Supabase · Payload',
    theme: 'Colour mode',
    themeSystem: 'System',
    themeLight: 'Light',
    themeDark: 'Dark',
    motion: 'Reduce motion',
    motionSystem: '(already on in your device settings)',
  },
  filter: { label: 'Filter by category', all: 'All', shown: 'Showing {n} {noun}' },
  view: { label: 'View', cards: 'Cards', list: 'List' },
  minutes: (n: number) => `${n} min`,
  readMinutes: (n: number) => `${n} min read`,
  optional: '(optional)',
  honeypot: 'Leave this field empty',
  breadcrumb: 'Breadcrumb',
  notFound: {
    meta: 'Page not found',
    title1: 'This page was',
    title2: 'not found',
    text: 'The link may be out of date, or this page is not available in English yet.',
    other: 'Монгол хувилбар',
  },
  blocks: {
    noFeatured: 'No featured projects published yet.',
    map: {
      aria: 'Projects shown as numbered points on a stylised map',
      badge: 'Project map',
      legend: 'Categories',
    },
  },
  work: {
    title: 'Projects',
    description: 'Systems, maps, games, books and content: everything I have built, by category.',
    empty: 'No projects published yet.',
    noun: 'projects',
  },
  case: {
    notFound: 'Project not found',
    brief: 'In short',
    audience: 'For',
    solved: 'What it solves',
    myPart: 'My part',
    role: 'My role',
    team: 'Team',
    period: 'Timeline',
    stack: 'Stack',
    links: 'Links',
    demo: 'Demo',
    code: 'Code',
    now: 'now',
    toc: 'On this page',
    tocTitle: 'Contents',
    problem: 'Problem',
    solution: 'Solution',
    features: 'Key features',
    arch: 'Architecture',
    screens: 'Screens',
    resultsLessons: 'Results and lessons',
    lessons: 'Lessons',
    related: 'Related notes',
    ctaTitle: 'Need something like this?',
    ctaText: 'Tell me briefly what you need and we will shape the solution together.',
    ctaButton: 'Discuss a project',
    others: 'Other projects',
    category: (name: string) => `Category · ${name}`,
    allInCategory: (n: number, name: string) => `All ${n} projects: ${name}`,
    allProjects: 'All projects',
    next: (n: string) => `Next · ${n} →`,
  },
  notes: {
    eyebrow: 'Notes',
    title: 'Notes from building',
    metaTitle: 'Notes',
    description: 'Short notes on what I learned and the decisions I made on each project.',
    empty: 'No notes published yet.',
    noun: 'notes',
    notFound: 'Note not found',
    relatedProject: 'Related project',
    all: '← All notes',
  },
  contact: {
    eyebrow: 'Contact',
    metaTitle: 'Contact',
    title1: 'What shall we',
    title2: 'build',
    title3: '?',
    description: 'Write to me with an idea, a question or a collaboration.',
    email: 'Email',
    place: 'Ulaanbaatar · UTC+8',
    intentLegend: 'What would you like to talk about?',
    intents: {
      job: { label: 'Job offer', hint: 'Join a team or company' },
      project: { label: 'Commission a project', hint: 'Web, systems, maps' },
      partner: { label: 'Build together', hint: 'Products, partnerships' },
      hi: { label: 'Just say hi', hint: 'Questions, ideas' },
    },
    privacy: 'Privacy policy',
    form: {
      name: 'Name',
      email: 'Email',
      budget: 'Budget and timeline',
      budgetHint: 'For example: within 3 months, a rough budget',
      message: 'Message',
      consent: 'I agree that my details are used only to reply to me.',
      sending: 'Sending…',
      submit: 'Send request',
      note: 'Your details are used only to reply.',
      sentTitle: 'Thank you! I have received your request.',
      sentText: 'I will reply by email soon.',
    },
  },
}

export const DICTS: Record<Locale, Dict> = { mn, en }
export const t = (locale: Locale): Dict => DICTS[locale]
