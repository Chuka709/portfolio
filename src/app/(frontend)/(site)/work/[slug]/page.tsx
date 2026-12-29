import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import React from 'react'

import { Button } from '@/components/ui/Button'
import { CaseMeta, type CaseMetaItem } from '@/components/ui/CaseMeta'
import { CategoryChip } from '@/components/ui/CategoryChip'
import { ImageSlot } from '@/components/ui/ImageSlot'
import { StatusLabel } from '@/components/ui/StatusLabel'
import { getProjectSummaries } from '@/lib/blockData'
import { pageMetadata } from '@/lib/metadata'
import { formatPeriod, getPublishedProject } from '@/lib/projectData'
import { safeHref } from '@/lib/ui'
import type { Category, Media, Post } from '@/payload-types'

import styles from './case.module.css'

/** Төслийн кейс. Static + ISR; зөвхөн нийтлэгдсэн. Клиент JS нэмэхгүй (бүгд Server Component). */
export const revalidate = 86400

type Params = Promise<{ slug: string }>

const asMedia = (m: number | Media | null | undefined): Media | null =>
  m && typeof m === 'object' && m.url ? m : null

export async function generateStaticParams() {
  try {
    return (await getProjectSummaries('mn')).map((p) => ({ slug: p.slug }))
  } catch (error) {
    if (process.env.NODE_ENV === 'production') throw error
    return []
  }
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params
  const p = await getPublishedProject(slug, 'mn')
  if (!p) return { title: 'Төсөл олдсонгүй', robots: { index: false, follow: false } }
  return pageMetadata({
    seo: p.seo,
    title: p.title,
    description: p.summary,
    path: `/work/${p.slug}`,
    ogImage: p.ogImage ?? p.cover,
  })
}

/** JSON-LD: `<` тэмдэгтийг escape хийж </script>-ээр гарахаас сэргийлнэ. */
const jsonLd = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c')

export default async function CasePage({ params }: { params: Params }) {
  const { slug } = await params
  const p = await getPublishedProject(slug, 'mn')
  if (!p) notFound()

  const all = await getProjectSummaries('mn')
  const index = all.findIndex((x) => x.slug === p.slug)
  const next = all.length > 1 && index >= 0 ? all[(index + 1) % all.length] : null
  const category = p.category && typeof p.category === 'object' ? (p.category as Category) : null
  const sameCategory = category ? all.filter((x) => x.category?.slug === category.slug).length : 0
  const workHref = category ? `/work?cat=${encodeURIComponent(category.slug)}` : '/work'

  const cover = asMedia(p.cover)
  const desktop = (p.desktopScreens ?? []).map(asMedia).filter((m): m is Media => !!m)
  const mobile = (p.mobileScreens ?? []).map(asMedia).filter((m): m is Media => !!m)
  const archImage = asMedia(p.architectureImage)
  const video = asMedia(p.video)
  const extras = (p.categoryExtras ?? []).map(asMedia).filter((m): m is Media => !!m)
  const features = p.features ?? []
  const results = p.results ?? []
  const posts = (p.relatedPosts ?? []).filter(
    (x): x is Post => typeof x === 'object' && !!x && x._status === 'published',
  )

  const links = [
    p.demoUrl ? { label: 'Демо', href: p.demoUrl } : null,
    p.codeUrl ? { label: 'Код', href: p.codeUrl } : null,
    ...(p.otherLinks ?? []).map((l) => ({ label: l.label, href: l.url })),
  ].filter((l): l is { label: string; href: string } => !!l && !!safeHref(l.href))

  const team = (p.collaborators ?? []).map((c) => (c.role ? `${c.name} (${c.role})` : c.name))
  const meta: CaseMetaItem[] = [
    { label: 'Миний үүрэг', value: p.role },
    ...(team.length ? [{ label: 'Баг', value: team.join(', ') }] : []),
    { label: 'Хугацаа', value: formatPeriod(p.periodStart, p.periodEnd) },
    { label: 'Стек', value: (p.stack ?? []).map((s) => s.label).join(', ') },
    ...(links.length ? [{ label: 'Холбоос', links }] : []),
  ]

  const toc = [
    { id: 'problem', label: 'Асуудал', show: true },
    { id: 'solution', label: 'Шийдэл', show: true },
    { id: 'features', label: 'Гол боломжууд', show: features.length > 0 },
    { id: 'arch', label: 'Архитектур', show: !!(p.architecture || archImage) },
    {
      id: 'screens',
      label: 'Дэлгэцүүд',
      show: desktop.length + mobile.length + extras.length > 0 || !!video,
    },
    {
      id: 'result',
      label: results.length ? 'Үр дүн ба сургамж' : 'Сургамж',
      show: !!(results.length || p.lessons),
    },
  ].filter((t) => t.show)

  const serverUrl = (process.env.NEXT_PUBLIC_SERVER_URL || '').replace(/\/$/, '')
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: p.title,
    description: p.summary,
    url: `${serverUrl}/work/${p.slug}`,
    dateCreated: p.periodStart ?? undefined,
    genre: category?.name,
    keywords: (p.stack ?? []).map((s) => s.label).join(', ') || undefined,
    image: cover ? `${serverUrl}${cover.sizes?.og?.url ?? cover.url}` : undefined,
  }

  return (
    <article className={styles.page}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(ld) }} />
      <header className={`wrap ${styles.intro}`}>
        <nav aria-label="Замын мөр" className={styles.crumbs}>
          <a href="/">Нүүр</a>
          <span aria-hidden="true">/</span>
          <a href="/work">Төслүүд</a>
          {category && (
            <>
              <span aria-hidden="true">/</span>
              <a href={workHref}>{category.name}</a>
            </>
          )}
          <span aria-hidden="true">/</span>
          <span aria-current="page">{p.title}</span>
        </nav>
        <div className={styles.tags}>
          {category && (
            <CategoryChip
              category={{
                slug: category.slug,
                name: category.name,
                color: category.color,
                background: category.background,
                textColor: category.textColor,
              }}
            />
          )}
          <StatusLabel status={p.status} />
          <span className={styles.period}>{formatPeriod(p.periodStart, p.periodEnd)}</span>
        </div>
        <h1 className={`display ${styles.title} rise-t`}>{p.title}</h1>
        <p className={styles.summary}>{p.summary}</p>
        <CaseMeta items={meta} />
      </header>

      {cover && (
        <div className={`wrap ${styles.cover}`}>
          <ImageSlot
            src={cover.sizes?.cover?.url ?? cover.url}
            alt={cover.alt}
            ratio="cover"
            radius="card"
            sizes="(min-width: 1328px) 1280px, calc(100vw - 40px)"
            priority
          />
        </div>
      )}

      <div className={`wrap ${styles.body}`}>
        {toc.length > 2 && (
          <nav aria-label="Энэ хуудсанд" className={styles.toc}>
            <span className={styles.tocTitle}>Агуулга</span>
            {toc.map((t) => (
              <a key={t.id} href={`#${t.id}`}>
                {t.label}
              </a>
            ))}
          </nav>
        )}
        <div className={styles.content}>
          <section id="problem" className={`${styles.section} reveal`}>
            <h2>Асуудал</h2>
            <p>{p.problem}</p>
          </section>
          <section id="solution" className={`${styles.section} reveal`}>
            <h2>Шийдэл</h2>
            <p>{p.solution}</p>
          </section>
          {features.length > 0 && (
            <section id="features" className={`${styles.section} reveal`}>
              <h2>Гол боломжууд</h2>
              <ol className={styles.features}>
                {features.map((f, i) => (
                  <li key={f.id ?? i}>
                    <span className={styles.num} aria-hidden="true">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <strong>{f.title}</strong>
                    <span>{f.text}</span>
                  </li>
                ))}
              </ol>
            </section>
          )}
          {(p.architecture || archImage) && (
            <section id="arch" className={`${styles.section} reveal`}>
              <h2>Архитектур</h2>
              {p.architecture && <p>{p.architecture}</p>}
              {archImage && (
                <figure className={styles.figure}>
                  {/* SVG-г upload үед allowlist цэвэрлэгч дахин бүтээсэн; <img>-ээр (скрипт ажиллахгүй). */}
                  {archImage.mimeType === 'image/svg+xml' ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={archImage.url!} alt={archImage.alt} loading="lazy" decoding="async" />
                  ) : (
                    <ImageSlot
                      src={archImage.sizes?.screen?.url ?? archImage.url}
                      alt={archImage.alt}
                      ratio="cover"
                      contain
                      sizes="(min-width: 1024px) 840px, calc(100vw - 40px)"
                    />
                  )}
                </figure>
              )}
            </section>
          )}
          {(desktop.length > 0 || mobile.length > 0 || extras.length > 0 || video) && (
            <section id="screens" className={`${styles.section} reveal`}>
              <h2>Дэлгэцүүд</h2>
              {video && (
                <video
                  className={styles.video}
                  src={video.url!}
                  controls
                  muted
                  playsInline
                  preload="none"
                  aria-label={video.alt}
                  poster={desktop[0]?.sizes?.screen?.url ?? undefined}
                />
              )}
              <div className={styles.desktop}>
                {desktop.map((m) => (
                  <ImageSlot
                    key={m.id}
                    src={m.sizes?.screen?.url ?? m.url}
                    alt={m.alt}
                    ratio="cover"
                    sizes="(min-width: 1024px) 840px, calc(100vw - 40px)"
                  />
                ))}
              </div>
              {mobile.length > 0 && (
                <div className={styles.mobile}>
                  {mobile.map((m) => (
                    <ImageSlot
                      key={m.id}
                      src={m.url}
                      alt={m.alt}
                      ratio="phone"
                      sizes="(min-width: 1024px) 200px, 45vw"
                    />
                  ))}
                </div>
              )}
              {extras.length > 0 && (
                <div className={styles.extras}>
                  {extras.map((m) =>
                    m.mimeType?.startsWith('video/') ? (
                      <video
                        key={m.id}
                        className={styles.video}
                        src={m.url!}
                        controls
                        muted
                        playsInline
                        preload="none"
                        aria-label={m.alt}
                      />
                    ) : (
                      <ImageSlot
                        key={m.id}
                        src={m.sizes?.card?.url ?? m.url}
                        alt={m.alt}
                        ratio="card"
                        sizes="(min-width: 1024px) 400px, calc(100vw - 40px)"
                      />
                    ),
                  )}
                </div>
              )}
            </section>
          )}
          {(results.length > 0 || p.lessons) && (
            <section id="result" className={`${styles.section} reveal`}>
              <h2>{results.length ? 'Үр дүн ба сургамж' : 'Сургамж'}</h2>
              {results.length > 0 && (
                <dl className={styles.results}>
                  {results.map((r, i) => (
                    <div key={r.id ?? i}>
                      <dt>{r.label}</dt>
                      <dd>{r.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
              {p.lessons && <p>{p.lessons}</p>}
            </section>
          )}
          {posts.length > 0 && (
            <section className={`${styles.section} reveal`} aria-labelledby="related">
              <h2 id="related">Холбоотой тэмдэглэл</h2>
              <ul className={styles.posts}>
                {posts.map((post) => (
                  <li key={post.id}>
                    <a href={`/notes/${encodeURIComponent(post.slug)}`}>{post.title}</a>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>

      <section className={`wrap ${styles.ctaWrap} reveal`} aria-labelledby="case-cta">
        <div className={styles.cta}>
          <div>
            <h2 id="case-cta">Ийм төсөл хийлгэх үү?</h2>
            <p>Хэрэгцээгээ товч бичээрэй, хамтдаа шийдлээ тодорхойлъё.</p>
          </div>
          <Button href="/contact?intent=project" variant="inverse" size="lg" arrow>
            Төсөл ярилцах
          </Button>
        </div>
      </section>

      <nav aria-label="Бусад төсөл" className={`wrap ${styles.next}`}>
        <a className={`${styles.nextLink} lift`} href={workHref}>
          <span>← {category ? `Ангилал · ${category.name}` : 'Төслүүд'}</span>
          <strong>{category ? `Бүх ${sameCategory} төсөл: ${category.name}` : 'Бүх төсөл'}</strong>
        </a>
        {next && next.slug !== p.slug && (
          <a className={`${styles.nextLink} lift`} href={`/work/${encodeURIComponent(next.slug)}`}>
            <span>Дараах · {next.number} →</span>
            <strong>{next.title}</strong>
          </a>
        )}
      </nav>
    </article>
  )
}
