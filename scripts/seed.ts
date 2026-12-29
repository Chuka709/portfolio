/**
 * Анхны өгөгдөл: 4 ангилал, сонголтоор анхны admin.
 * Ажиллуулах: pnpm seed
 * Admin үүсгэх бол: ADMIN_EMAIL, ADMIN_PASSWORD (≥12 тэмдэгт)-ийг тухайн терминалд л өгнө.
 * Давтан ажиллуулахад байгаа өгөгдлийг дахин үүсгэхгүй.
 */
import config from '@payload-config'
import { getPayload } from 'payload'

const categories = [
  {
    slug: 'system',
    name: { mn: 'Систем', en: 'Systems' },
    color: '#2348E8',
    background: '#E3E8FD',
    order: 1,
  },
  {
    slug: 'map',
    name: { mn: 'Газрын зураг', en: 'Maps' },
    color: '#1F7A4D',
    background: '#DDEDE3',
    textColor: '#1C7046',
    order: 2,
  },
  {
    slug: 'game',
    name: { mn: 'Тоглоом', en: 'Games' },
    color: '#D9412B',
    background: '#F8E1DC',
    textColor: '#A82E1B',
    order: 3,
  },
  {
    slug: 'content',
    name: { mn: 'Ном, контент', en: 'Books & content' },
    color: '#B7791F',
    background: '#F4E8D2',
    textColor: '#8A5A12',
    order: 4,
  },
]

const payload = await getPayload({ config })

for (const c of categories) {
  const existing = await payload.find({
    collection: 'categories',
    where: { slug: { equals: c.slug } },
    limit: 1,
  })
  if (existing.totalDocs > 0) continue
  const doc = await payload.create({
    collection: 'categories',
    locale: 'mn',
    data: {
      slug: c.slug,
      name: c.name.mn,
      color: c.color,
      background: c.background,
      textColor: c.textColor,
      order: c.order,
    },
  })
  await payload.update({
    collection: 'categories',
    id: doc.id,
    locale: 'en',
    data: { name: c.name.en },
  })
  payload.logger.info(`Ангилал нэмэв: ${c.name.mn}`)
}

const email = process.env.ADMIN_EMAIL
const password = process.env.ADMIN_PASSWORD
if (email && password) {
  const { totalDocs } = await payload.count({ collection: 'users' })
  if (totalDocs === 0) {
    await payload.create({
      collection: 'users',
      data: { email, password, name: 'Admin', roles: ['admin'] },
      context: { allowFirstUser: true },
    })
    payload.logger.info(`Анхны admin үүсгэв: ${email}`)
  } else {
    payload.logger.info('Хэрэглэгч аль хэдийн байгаа тул admin үүсгэсэнгүй.')
  }
}

process.exit(0)
