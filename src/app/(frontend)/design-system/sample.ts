/** Зөвхөн дизайн системийн хуудсанд: дизайнаас авсан жишээ өгөгдөл (CMS-ийн бодит өгөгдөл биш). */
import type { NoteSummary } from '@/components/ui/NoteRow'
import type { ProjectSummary } from '@/components/ui/ProjectCard'
import type { CategoryRef } from '@/components/ui/types'

export const CATEGORIES: CategoryRef[] = [
  { slug: 'system', name: 'Систем', color: '#2348E8', background: '#E3E8FD' },
  {
    slug: 'map',
    name: 'Газрын зураг',
    color: '#1F7A4D',
    background: '#DDEDE3',
    textColor: '#1C7046',
  },
  { slug: 'game', name: 'Тоглоом', color: '#D9412B', background: '#F8E1DC', textColor: '#A82E1B' },
  {
    slug: 'content',
    name: 'Ном, контент',
    color: '#B7791F',
    background: '#F4E8D2',
    textColor: '#8A5A12',
  },
]

const cat = (slug: string) => CATEGORIES.find((c) => c.slug === slug) ?? null

export const PROJECTS: ProjectSummary[] = [
  {
    slug: 'nomada',
    number: '01',
    title: 'Nomada',
    summary: 'Тээврийн хэрэгслийн GPS хяналтын олон байгууллагын SaaS платформ',
    year: 2026,
    status: 'in-development',
    stack: ['Java', 'Kafka', 'ClickHouse', 'NestJS', 'Next.js', 'MapLibre'],
    category: cat('system'),
  },
  {
    slug: 'retail-system',
    number: '02',
    title: 'Нэгдсэн удирдлагын систем',
    summary:
      'Олон салбартай худалдааны байгууллагын бараа, үлдэгдэл, борлуулалтын нэгдсэн удирдлага',
    year: 2026,
    status: 'in-use',
    stack: ['Next.js', 'Supabase', 'Vercel'],
    category: cat('system'),
  },
  {
    slug: 'mongolia-map',
    number: '04',
    title: 'Монголын газрын зураг',
    summary: 'Аппуудын суурь болох өөрийн газрын зураг: рельеф, зам, хайлт, маршрут',
    year: 2026,
    status: 'in-use',
    stack: ['Planetiler', 'PMTiles', 'MapLibre', 'OSRM'],
    category: cat('map'),
  },
  {
    slug: 'trap-mail',
    number: '05',
    title: 'Урхин захидал',
    summary: 'Урхитай түвшингээ найздаа холбоосоор илгээдэг PWA тоглоом',
    year: 2026,
    status: 'prototype',
    stack: ['Next.js PWA', 'Canvas', 'Supabase'],
    category: cat('game'),
  },
  {
    slug: 'shagai',
    number: '08',
    title: 'Шагайн аян',
    summary: 'Монгол шагайн наадамд суурилсан гар утасны тоглоом',
    year: 2026,
    status: 'paused',
    stack: [],
    category: cat('game'),
  },
  {
    slug: 'byatskhan-sudlaachid',
    number: '06',
    title: 'Бяцхан судлаачид',
    summary: 'Цэцэрлэг, бага ангийн хүүхдэд зориулсан ном ба анимэшн цуврал',
    year: 2026,
    status: 'publishing',
    stack: ['SVG зураг', 'Кодоор анимэшн', 'YouTube'],
    category: cat('content'),
  },
]

export const NOTES: NoteSummary[] = [
  {
    slug: 'gps-ingest',
    title: 'GPS өгөгдлийг секундэд 10 000 мөрөөр хүлээн авах',
    excerpt: 'Kafka, ClickHouse-ийг ямар дарааллаар холбосон тухай.',
    publishedAt: '2026-12-20T03:00:00Z',
    readingMinutes: 6,
    projectName: 'Nomada',
    category: cat('system'),
  },
  {
    slug: 'pmtiles',
    title: 'Монголын газрын зургийг нэг файлаар өгөх',
    excerpt: 'PMTiles ба CDN: сервергүй tile.',
    publishedAt: '2026-12-11T03:00:00Z',
    readingMinutes: 4,
    projectName: 'Монголын газрын зураг',
    category: cat('map'),
  },
]
