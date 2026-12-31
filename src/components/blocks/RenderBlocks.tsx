import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import React from 'react'

import { Button } from '@/components/ui/Button'
import { ImageSlot } from '@/components/ui/ImageSlot'
import { IndexList, IndexRow } from '@/components/ui/IndexRow'
import { NoteRow } from '@/components/ui/NoteRow'
import { ProjectCard } from '@/components/ui/ProjectCard'
import { getCategories, getLatestNotes, getProjectSummaries } from '@/lib/blockData'
import { localePath, t } from '@/i18n'
import type { Locale } from '@/lib/pagePaths'
import { categoryStyle, safeHref } from '@/lib/ui'
import type { Document, Media, Page } from '@/payload-types'

import styles from './Blocks.module.css'
import { HeroArt } from './HeroArt'
import { HeroMap } from './HeroMap'
import { RichTextContent } from './RichTextContent'
import { BlockHeading, Section } from './Section'

type AnyBlock = NonNullable<Page['layout']>[number]
type Of<T extends AnyBlock['blockType']> = Extract<AnyBlock, { blockType: T }>

type Link = { label?: string | null; href?: string | null } | null | undefined
const hasLink = (l: Link): l is { label: string; href: string } =>
  Boolean(l?.label && safeHref(l?.href))

/**
 * *үг* → <em>үг</em>. HTML биш, React элемент тул XSS-гүй. `decorate` өгвөл тодруулсан үг бүрт
 * (дарааллаар) нэмэлт атрибут: нүүрний гарчгийн ангиллын өнгөт доогуур зураас, газрын зургийн холбоо.
 */
function emphasize(
  text: string,
  decorate?: (i: number) => React.HTMLAttributes<HTMLElement> | undefined,
): React.ReactNode[] {
  let n = 0
  return text.split(/(\*[^*\n]{1,40}\*)/g).map((part, i) =>
    /^\*[^*]+\*$/.test(part) ? (
      <em key={i} {...decorate?.(n++)}>
        {part.slice(1, -1)}
      </em>
    ) : (
      <React.Fragment key={i}>{part}</React.Fragment>
    ),
  )
}

const projectHref = (slug: string, locale: Locale) =>
  localePath(locale, `/work/${encodeURIComponent(slug)}`)

/** CMS-ийн дотоод холбоосыг тухайн хэлний зам болгоно (/work → /en/work). */
const lhref = (href: string, locale: Locale) => localePath(locale, safeHref(href) ?? href)

async function Hero({
  block,
  first,
  locale,
  withMap,
}: {
  block: Of<'hero'>
  first: boolean
  locale: Locale
  withMap: boolean
}) {
  const H = first ? 'h1' : 'h2'
  // Эхний дэлгэцийн блок (LCP): гадна хүрээ scroll-reveal-гүй, гарчиг зөвхөн transform.
  const settings = first ? { ...block.settings, animation: 'off' as const } : block.settings
  const animated = block.settings?.animation !== 'off'
  const showMap = withMap && block.showProjectMap !== false
  const [projects, categories] = showMap
    ? await Promise.all([getProjectSummaries(locale), getCategories(locale)])
    : [[], []]
  const hasMap = projects.length > 0
  // Газрын зураг хүссэн ч нийтэлсэн төсөл алга бол баруун тал хоосон үлдэхгүй.
  const showArt = showMap && !hasMap
  const d = t(locale).blocks
  // Тодруулсан үг бүр дарааллаараа ангиллын өнгөтэй доогуур зураас (газрын зураг байгаа үед).
  const decorate = hasMap
    ? (i: number) => {
        const c = categories[i]
        if (!c) return undefined
        return {
          className: animated ? `${styles.mark} ${styles.markAnim}` : styles.mark,
          'data-hl': i,
          style: { ...categoryStyle(c), '--i': i } as React.CSSProperties,
        }
      }
    : undefined
  return (
    <Section settings={settings}>
      <div className={hasMap || showArt ? styles.heroGrid : undefined}>
        <div className={styles.hero}>
          {block.eyebrow && <p className={`eyebrow ${animated ? 'rise' : ''}`}>{block.eyebrow}</p>}
          {/* LCP элемент: зөвхөн transform хөдөлгөөн (.rise-t), opacity 0-ээс эхлэхгүй. */}
          <H className={`${styles.heroTitle} ${animated ? 'rise-t' : ''}`}>
            {emphasize(block.title, decorate)}
          </H>
          {block.text && (
            <p
              className={`${styles.lead} ${animated ? 'rise' : ''}`}
              style={{ '--d': '120ms' } as React.CSSProperties}
            >
              {block.text}
            </p>
          )}
          {(hasLink(block.primary) || hasLink(block.secondary)) && (
            <div className={`${styles.actions} ${animated ? 'rise-t' : ''}`}>
              {hasLink(block.primary) && (
                <Button href={lhref(block.primary.href, locale)} variant="primary" size="lg" arrow>
                  {block.primary.label}
                </Button>
              )}
              {hasLink(block.secondary) && (
                <Button href={lhref(block.secondary.href, locale)} variant="secondary" size="lg">
                  {block.secondary.label}
                </Button>
              )}
            </div>
          )}
          {block.availability && <span className={styles.availability}>{block.availability}</span>}
        </div>
        {showArt && (
          <div
            className={animated ? 'rise' : undefined}
            style={{ '--d': '200ms' } as React.CSSProperties}
          >
            <HeroArt />
          </div>
        )}
        {hasMap && (
          <div
            className={animated ? 'rise' : undefined}
            style={{ '--d': '200ms' } as React.CSSProperties}
          >
            <HeroMap
              projects={projects}
              categories={categories}
              hrefFor={(slug) => projectHref(slug, locale)}
              workHref={(cat) => `${localePath(locale, '/work')}?cat=${encodeURIComponent(cat)}`}
              labels={d.map}
            />
          </div>
        )}
      </div>
    </Section>
  )
}

function Paths({ block, locale }: { block: Of<'paths'>; locale: Locale }) {
  const items = (block.items ?? []).filter((i) => safeHref(i.href))
  if (items.length === 0) return null
  return (
    <Section settings={block.settings} label={block.heading}>
      <BlockHeading>{block.heading}</BlockHeading>
      <ul className={styles.paths}>
        {items.map((item) => (
          <li key={item.id ?? item.href}>
            <a className={`${styles.path} lift`} href={lhref(item.href, locale)}>
              <span>{item.question}</span>
              <strong>{item.label} →</strong>
            </a>
          </li>
        ))}
      </ul>
    </Section>
  )
}

async function FeaturedProjects({
  block,
  locale,
}: {
  block: Of<'featuredProjects'>
  locale: Locale
}) {
  const all = await getProjectSummaries(locale)
  let list = all.filter((p) => p.featured)
  if (block.source === 'manual') {
    const ids = (block.projects ?? []).map((p) => (typeof p === 'object' ? p.id : p))
    list = ids
      .map((id) => all.find((p) => p.id === id))
      .filter((p): p is (typeof all)[number] => !!p)
  }
  list = list.slice(0, 3)
  return (
    <Section settings={block.settings} label={block.heading}>
      <BlockHeading>{block.heading}</BlockHeading>
      {list.length === 0 ? (
        <p className={styles.empty}>{t(locale).blocks.noFeatured}</p>
      ) : (
        <ul className={styles.cards}>
          {list.map((p, i) => (
            <li key={p.slug}>
              <ProjectCard
                project={p}
                href={projectHref(p.slug, locale)}
                priority={i === 0}
                showCategory
                locale={locale}
              />
            </li>
          ))}
        </ul>
      )}
    </Section>
  )
}

async function ProjectIndex({ block, locale }: { block: Of<'projectIndex'>; locale: Locale }) {
  const all = await getProjectSummaries(locale)
  const list = block.excludeFeatured ? all.filter((p) => !p.featured) : all
  if (list.length === 0) return null
  return (
    <Section settings={block.settings} label={block.heading}>
      <BlockHeading>{block.heading}</BlockHeading>
      <IndexList label={block.heading}>
        {list.map((p) => (
          <IndexRow key={p.slug} project={p} href={projectHref(p.slug, locale)} locale={locale} />
        ))}
      </IndexList>
      {hasLink(block.link) && (
        <div className={styles.more}>
          <Button href={lhref(block.link.href, locale)} variant="secondary" arrow>
            {block.link.label}
          </Button>
        </div>
      )}
    </Section>
  )
}

function Now({ block }: { block: Of<'now'> }) {
  return (
    <Section settings={block.settings} label={block.heading}>
      <BlockHeading>{block.heading}</BlockHeading>
      <ul className={styles.now}>
        {(block.items ?? []).map((i) => (
          <li key={i.id ?? i.label}>
            <strong>{i.label}:</strong>
            <span>{i.text}</span>
          </li>
        ))}
      </ul>
    </Section>
  )
}

async function LatestNotes({ block, locale }: { block: Of<'latestNotes'>; locale: Locale }) {
  const notes = await getLatestNotes(locale, block.count ?? 3)
  if (notes.length === 0) return null
  return (
    <Section settings={block.settings} label={block.heading}>
      <BlockHeading>{block.heading}</BlockHeading>
      <ul className={styles.notes}>
        {notes.map((n) => (
          <li key={n.slug}>
            <NoteRow
              note={n}
              href={localePath(locale, `/notes/${encodeURIComponent(n.slug)}`)}
              locale={locale}
            />
          </li>
        ))}
      </ul>
    </Section>
  )
}

function RichTextBlock({ block, locale }: { block: Of<'richText'>; locale: Locale }) {
  return (
    <Section settings={block.settings}>
      <div className={styles.prose}>
        <RichTextContent data={block.content as unknown as SerializedEditorState} locale={locale} />
      </div>
    </Section>
  )
}

function Cta({ block, locale }: { block: Of<'cta'>; locale: Locale }) {
  return (
    <Section settings={block.settings} label={block.heading}>
      <div className={styles.cta}>
        <BlockHeading>{block.heading}</BlockHeading>
        {block.text && <p className={styles.lead}>{block.text}</p>}
        {hasLink(block.link) && (
          <Button
            href={lhref(block.link.href, locale)}
            variant={block.settings?.background === 'band' ? 'inverse' : 'primary'}
            size="lg"
            arrow
          >
            {block.link.label}
          </Button>
        )}
      </div>
    </Section>
  )
}

const fileSize = (bytes: number | null | undefined, locale: Locale) => {
  if (!bytes) return null
  const kb = bytes / 1024
  const n = kb < 1024 ? `${Math.max(1, Math.round(kb))} KB` : `${(kb / 1024).toFixed(1)} MB`
  return locale === 'mn' ? n.replace('.', ',') : n
}

/** PDF татах (CV). Тухайн хэлээр файлгүй, эсвэл буруу холбоостой бол юу ч харуулахгүй. */
function Download({ block, locale }: { block: Of<'download'>; locale: Locale }) {
  const file = block.file && typeof block.file === 'object' ? (block.file as Document) : null
  // Payload-ийн файл замаар (өөрийн домэйн, Storage-ийн хандалтын шалгалттай), серверийн URL-аас үл хамааран.
  if (!file?.filename || file.mimeType !== 'application/pdf') return null
  const href = `/api/documents/file/${encodeURIComponent(file.filename)}`
  const d = t(locale).blocks
  const size = fileSize(file.filesize, locale)
  const name = (file.filename ?? 'cv.pdf').replace(/[^\w.-]+/g, '-')
  return (
    <Section settings={block.settings} label={block.heading || undefined}>
      <div className={styles.cta}>
        {block.heading && <BlockHeading>{block.heading}</BlockHeading>}
        {block.text && <p className={styles.lead}>{block.text}</p>}
        <Button
          href={href}
          download={name}
          type="application/pdf"
          variant={block.settings?.background === 'band' ? 'inverse' : 'primary'}
          size="lg"
        >
          {block.label || d.download}
        </Button>
        {size && <p className={styles.fileMeta}>{d.pdf(size)}</p>}
      </div>
    </Section>
  )
}

function Faq({ block }: { block: Of<'faq'> }) {
  return (
    <Section settings={block.settings} label={block.heading}>
      <BlockHeading>{block.heading}</BlockHeading>
      {/* <details>: JS-гүй нээгдэж хаагдана, хүртээмжтэй. */}
      <div className={styles.faq}>
        {(block.items ?? []).map((i) => (
          <details key={i.id ?? i.question}>
            <summary>{i.question}</summary>
            <p>{i.answer}</p>
          </details>
        ))}
      </div>
    </Section>
  )
}

function Gallery({ block }: { block: Of<'gallery'> }) {
  const images = (block.images ?? []).filter((i) => typeof i.image === 'object' && i.image)
  if (images.length === 0) return null
  return (
    <Section settings={block.settings} label={block.heading}>
      <BlockHeading>{block.heading}</BlockHeading>
      <div className={styles.gallery}>
        {images.map((i) => {
          const m = i.image as Media
          return (
            <figure key={i.id ?? m.id} style={{ margin: 0 }}>
              <ImageSlot
                src={m.sizes?.card?.url ?? m.url}
                alt={m.alt}
                ratio="card"
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              />
              {i.caption && <figcaption>{i.caption}</figcaption>}
            </figure>
          )
        })}
      </div>
    </Section>
  )
}

/** Хуудасны блокуудыг дарааллаар нь render хийнэ (Server Component, клиент JS 0). */
export async function RenderBlocks({
  blocks,
  locale,
  projectMap = false,
}: {
  blocks: Page['layout'] | null | undefined
  locale: Locale
  /** Нүүр хуудсанд л: эхний hero-д төслийн газрын зураг (hero-ийн «газрын зураг харуулах»-аар унтраана). */
  projectMap?: boolean
}) {
  if (!blocks?.length) return null
  return (
    <>
      {blocks.map((block, index) => {
        const key = block.id ?? `${block.blockType}-${index}`
        switch (block.blockType) {
          case 'hero':
            return (
              <Hero
                key={key}
                block={block}
                first={index === 0}
                locale={locale}
                withMap={projectMap && index === 0}
              />
            )
          case 'paths':
            return <Paths key={key} block={block} locale={locale} />
          case 'featuredProjects':
            return <FeaturedProjects key={key} block={block} locale={locale} />
          case 'projectIndex':
            return <ProjectIndex key={key} block={block} locale={locale} />
          case 'now':
            return <Now key={key} block={block} />
          case 'latestNotes':
            return <LatestNotes key={key} block={block} locale={locale} />
          case 'richText':
            return <RichTextBlock key={key} block={block} locale={locale} />
          case 'cta':
            return <Cta key={key} block={block} locale={locale} />
          case 'download':
            return <Download key={key} block={block} locale={locale} />
          case 'faq':
            return <Faq key={key} block={block} />
          case 'gallery':
            return <Gallery key={key} block={block} />
          default:
            return null
        }
      })}
    </>
  )
}
