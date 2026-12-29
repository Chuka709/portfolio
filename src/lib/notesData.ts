import 'server-only'

import config from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'

import type { NoteSummary } from '@/components/ui/NoteRow'
import type { CategoryRef } from '@/components/ui/types'
import { type Locale, noFallback } from '@/lib/pagePaths'
import { readingMinutes } from '@/lib/siteHelpers'
import type { Category, Post } from '@/payload-types'

/**
 * Тэмдэглэл: зөвхөн нийтлэгдсэн, нийтэлсэн огноотой. Төсөлтэй холбоог «Төсөл → Холбоотой тэмдэглэл»-ээс
 * (урвуу) уншина. build/ISR үед л DB-д хандана, tag-аар шинэчлэгдэнэ.
 */
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

type ProjectRef = { slug: string; title: string; category: CategoryRef | null }

const categoryRef = (c: number | Category | null | undefined): CategoryRef | null =>
  c && typeof c === 'object'
    ? {
        slug: c.slug,
        name: c.name,
        color: c.color,
        background: c.background,
        textColor: c.textColor,
      }
    : null

/** Тэмдэглэл бүрт холбогдсон (нийтлэгдсэн) төслүүд. */
const projectsByNote = async (locale: Locale): Promise<Map<number, ProjectRef[]>> => {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'projects',
    locale,
    ...noFallback(locale),
    depth: 1,
    limit: 100,
    sort: 'order',
    overrideAccess: false,
    where: { _status: { equals: 'published' }, relatedPosts: { exists: true } },
    select: { title: true, slug: true, category: true, relatedPosts: true },
    populate: { posts: { slug: true } },
  })
  const map = new Map<number, ProjectRef[]>()
  for (const p of docs) {
    if (!p.title) continue
    const ref = { slug: p.slug, title: p.title, category: categoryRef(p.category) }
    for (const post of p.relatedPosts ?? []) {
      const id = typeof post === 'object' ? post.id : post
      map.set(id, [...(map.get(id) ?? []), ref])
    }
  }
  return map
}

export const getPublishedNotes = unstable_cache(
  async (locale: Locale): Promise<NoteSummary[]> => {
    const payload = await getPayload({ config })
    const [{ docs }, projects] = await Promise.all([
      payload.find({
        collection: 'posts',
        locale,
        ...noFallback(locale),
        depth: 0,
        limit: 200,
        sort: '-publishedAt',
        overrideAccess: false,
        where: { _status: { equals: 'published' }, publishedAt: { exists: true } },
        select: { title: true, slug: true, excerpt: true, publishedAt: true, content: true },
      }),
      projectsByNote(locale),
    ])
    return docs
      .filter((d) => d.title)
      .map((d) => {
        const project = projects.get(d.id)?.[0]
        return {
          slug: d.slug,
          title: d.title,
          excerpt: d.excerpt,
          publishedAt: d.publishedAt as string,
          readingMinutes: readingMinutes(d.content),
          projectName: project?.title ?? null,
          category: project?.category ?? null,
        }
      })
  },
  ['published-notes'],
  { tags: ['posts', 'projects', 'categories'], revalidate: 60 * 60 * 24 },
)

export const getPublishedNote = unstable_cache(
  async (
    slug: string,
    locale: Locale,
  ): Promise<{ post: Post; projects: ProjectRef[]; minutes: number } | null> => {
    if (!SLUG_RE.test(slug)) return null
    const payload = await getPayload({ config })
    const { docs } = await payload.find({
      collection: 'posts',
      locale,
      ...noFallback(locale),
      depth: 1,
      limit: 1,
      overrideAccess: false,
      where: {
        slug: { equals: slug },
        _status: { equals: 'published' },
        publishedAt: { exists: true },
      },
    })
    const post = docs[0] as Post | undefined
    if (!post?.title) return null
    const projects = (await projectsByNote(locale)).get(post.id) ?? []
    return { post, projects, minutes: readingMinutes(post.content) }
  },
  ['published-note'],
  { tags: ['posts', 'projects', 'categories', 'media'], revalidate: 60 * 60 * 24 },
)
