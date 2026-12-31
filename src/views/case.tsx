import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import React from 'react'

import { Button } from '@/components/ui/Button'
import { CaseMeta, type CaseMetaItem } from '@/components/ui/CaseMeta'
import { CategoryChip } from '@/components/ui/CategoryChip'
import { ImageSlot } from '@/components/ui/ImageSlot'
import { StatusLabel } from '@/components/ui/StatusLabel'
import { localePath, t, type Locale } from '@/i18n'
import { getProjectSummaries } from '@/lib/blockData'
import { pageMetadata } from '@/lib/metadata'
import { ogPath } from '@/lib/og/path'
import { formatPeriod, getPublishedProject } from '@/lib/projectData'
import { cssIdent, safeHref } from '@/lib/ui'
import type { Category, Media, Post } from '@/payload-types'

import styles from './case.module.css'

/** Төслийн кейс. Зөвхөн нийтлэгдсэн. Клиент JS нэмэхгүй (бүгд Server Component). */
export type CaseParams = Promise<{ slug: string }>
type Params = CaseParams

const asMedia = (m: number | Media | null | undefined): Media | null =>
  m && typeof m === 'object' && m.url ? m : null

export async function caseParams(locale: Locale) {
  try {
    return (await getProjectSummaries(locale)).map((p) => ({ slug: p.slug }))
  } catch (error) {
    if (process.env.NODE_ENV === 'production') throw error
    return []
  }
}

export async function caseMetadata(params: Params, locale: Locale): Promise<Metadata> {
  const { slug } = await params
  const [p, other] = await Promise.all([
    getPublishedProject(slug, locale),
    getPublishedProject(slug, locale === 'en' ? 'mn' : 'en'),
  ])
  if (!p) return { title: t(locale).case.notFound, robots: { index: false, follow: false } }
  const path = `/work/${p.slug}`
  return pageMetadata({
    locale,
    seo: p.seo,
    title: p.title,
    description: p.summary,
    path: localePath(locale, path),
    ogImage: p.ogImage,
    card: ogPath(locale, 'work', p.slug),
    languages: other ? { mn: path, en: localePath('en', path) } : undefined,
  })
}

/** JSON-LD: `<` тэмдэгтийг escape хийж </script>-ээр гарахаас сэргийлнэ. */
const jsonLd = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c')

export async function CaseView({ params, locale }: { params: Params; locale: Locale }) {
  const { slug } = await params
  const p = await getPublishedProject(slug, locale)
  if (!p) notFound()
  const d = t(locale)
  const c = d.case
  const L = (path: string) => localePath(locale, path)

  const all = await getProjectSummaries(locale)
  const index = all.findIndex((x) => x.slug === p.slug)
  const next = all.length > 1 && index >= 0 ? all[(index + 1) % all.length] : null
  const category = p.category && typeof p.category === 'object' ? (p.category as Category) : null
  const sameCategory = category ? all.filter((x) => x.category?.slug === category.slug).length : 0
  const workHref = L(category ? `/work?cat=${encodeURIComponent(category.slug)}` : '/work')

  const cover = asMedia(p.cover)
  const desktop = (p.desktopScreens ?? []).map(asMedia).filter((m): m is Media => !!m)
  const mobile = (p.mobileScreens ?? []).map(asMedia).filter((m): m is Media => !!m)
  const archImage = asMedia(p.architectureImage)
  const video = asMedia(p.video)
  const extras = (p.categoryExtras ?? []).map(asMedia).filter((m): m is Media => !!m)
  const features = p.features ?? []
  const results = p.results ?? []
  const posts = (p.relatedPosts ?? []).filter(
    (x): x is Post =>
      typeof x === 'object' &&
      !!x &&
      x._status === 'published' &&
      !!x.title &&
      (locale !== 'en' || !!x.publishEn),
  )

  const links = [
    p.demoUrl ? { label: c.demo, href: p.demoUrl } : null,
    p.codeUrl ? { label: c.code, href: p.codeUrl } : null,
    ...(p.otherLinks ?? []).map((l) => ({ label: l.label, href: l.url })),
  ].filter((l): l is { label: string; href: string } => !!l && !!safeHref(l.href))

  const team = (p.collaborators ?? []).map((c) => (c.role ? `${c.name} (${c.role})` : c.name))
  const meta: CaseMetaItem[] = [
    ...(p.role ? [{ label: c.role, value: p.role }] : []),
    ...(team.length ? [{ label: c.team, value: team.join(', ') }] : []),
    { label: c.period, value: formatPeriod(p.periodStart, p.periodEnd, c.now) },
    { label: c.stack, value: (p.stack ?? []).map((s) => s.label).join(', ') },
    ...(links.length ? [{ label: c.links, links }] : []),
  ]

  const brief = [
    { label: c.audience, value: p.brief?.audience },
    { label: c.solved, value: p.brief?.solved },
    { label: c.myPart, value: p.brief?.myPart },
  ].filter((b): b is { label: string; value: string } => !!b.value?.trim())

  const toc = [
    { id: 'problem', label: c.problem, show: !!p.problem },
    { id: 'solution', label: c.solution, show: !!p.solution },
    { id: 'features', label: c.features, show: features.length > 0 },
    { id: 'arch', label: c.arch, show: !!(p.architecture || archImage) },
    {
      id: 'screens',
      label: c.screens,
      show: desktop.length + mobile.length + extras.length > 0 || !!video,
    },
    {
      id: 'result',
      label: results.length ? c.resultsLessons : c.lessons,
      show: !!(results.length || p.lessons),
    },
  ].filter((t) => t.show)

  const serverUrl = (process.env.NEXT_PUBLIC_SERVER_URL || '').replace(/\/$/, '')
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: p.title,
    description: p.summary,
    url: `${serverUrl}${L(`/work/${p.slug}`)}`,
    inLanguage: locale,
    dateCreated: p.periodStart ?? undefined,
    genre: category?.name,
    keywords: (p.stack ?? []).map((s) => s.label).join(', ') || undefined,
    image: cover ? `${serverUrl}${cover.sizes?.og?.url ?? cover.url}` : undefined,
  }

  return (
    <article className={styles.page}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(ld) }} />
      <header className={`wrap ${styles.intro}`}>
        <nav aria-label={d.breadcrumb} className={styles.crumbs}>
          <a href={L('/')}>{d.home}</a>
          <span aria-hidden="true">/</span>
          <a href={L('/work')}>{d.work.title}</a>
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
          <StatusLabel status={p.status} locale={locale} />
          <span className={styles.period}>{formatPeriod(p.periodStart, p.periodEnd, c.now)}</span>
        </div>
        <h1 className={`display ${styles.title} rise-t`}>{p.title}</h1>
        <p className={styles.summary}>{p.summary}</p>
        {brief.length > 0 && (
          <ul aria-label={c.brief} className={styles.brief}>
            {brief.map((b) => (
              <li key={b.label}>
                <strong>{`${b.label}:`}</strong> {b.value}
              </li>
            ))}
          </ul>
        )}
        <CaseMeta items={meta} />
      </header>

      {cover && (
        <div
          className={`wrap ${styles.cover}`}
          // Картын зураг энэ нүүр зураг руу томорч шилжинэ (cross-document view transition, ижил нэр).
          style={{ viewTransitionName: cssIdent('art', p.slug) }}
        >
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
          <nav aria-label={c.toc} className={styles.toc}>
            <span className={styles.tocTitle}>{c.tocTitle}</span>
            {toc.map((t) => (
              <a key={t.id} href={`#${t.id}`}>
                {t.label}
              </a>
            ))}
          </nav>
        )}
        <div className={styles.content}>
          {p.problem && (
            <section id="problem" className={`${styles.section} reveal`}>
              <h2>{c.problem}</h2>
              <p>{p.problem}</p>
            </section>
          )}
          {p.solution && (
            <section id="solution" className={`${styles.section} reveal`}>
              <h2>{c.solution}</h2>
              <p>{p.solution}</p>
            </section>
          )}
          {features.length > 0 && (
            <section id="features" className={`${styles.section} reveal`}>
              <h2>{c.features}</h2>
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
              <h2>{c.arch}</h2>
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
              <h2>{c.screens}</h2>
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
              <h2>{results.length ? c.resultsLessons : c.lessons}</h2>
              {results.length > 0 && (
                <dl className={styles.results}>
                  {results.map((r, i) => (
                    <div key={r.id ?? i}>
                      <dt>{r.label}</dt>
                      <dd>{r.value}</dd>
                      {r.source && (
                        <dd className={styles.source}>
                          {c.source}: {r.source}
                        </dd>
                      )}
                    </div>
                  ))}
                </dl>
              )}
              {p.lessons && <p>{p.lessons}</p>}
            </section>
          )}
          {posts.length > 0 && (
            <section className={`${styles.section} reveal`} aria-labelledby="related">
              <h2 id="related">{c.related}</h2>
              <ul className={styles.posts}>
                {posts.map((post) => (
                  <li key={post.id}>
                    <a href={L(`/notes/${encodeURIComponent(post.slug)}`)}>{post.title}</a>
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
            <h2 id="case-cta">{c.ctaTitle}</h2>
            <p>{c.ctaText}</p>
          </div>
          <Button href={L('/contact?intent=project')} variant="inverse" size="lg" arrow>
            {c.ctaButton}
          </Button>
        </div>
      </section>

      <nav aria-label={c.others} className={`wrap ${styles.next}`}>
        <a className={`${styles.nextLink} lift`} href={workHref}>
          <span>← {category ? c.category(category.name) : d.work.title}</span>
          <strong>{category ? c.allInCategory(sameCategory, category.name) : c.allProjects}</strong>
        </a>
        {next && next.slug !== p.slug && (
          <a
            className={`${styles.nextLink} lift`}
            href={L(`/work/${encodeURIComponent(next.slug)}`)}
          >
            <span>{c.next(next.number ?? '')}</span>
            <strong>{next.title}</strong>
          </a>
        )}
      </nav>
    </article>
  )
}
