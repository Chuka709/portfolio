import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import React from 'react'

import { Button } from '@/components/ui/Button'
import { ImageSlot } from '@/components/ui/ImageSlot'
import { IndexList, IndexRow } from '@/components/ui/IndexRow'
import { NoteRow } from '@/components/ui/NoteRow'
import { ProjectCard } from '@/components/ui/ProjectCard'
import { getLatestNotes, getProjectSummaries } from '@/lib/blockData'
import type { Locale } from '@/lib/pagePaths'
import { safeHref } from '@/lib/ui'
import type { Media, Page } from '@/payload-types'

import styles from './Blocks.module.css'
import { RichTextContent } from './RichTextContent'
import { BlockHeading, Section } from './Section'

type AnyBlock = NonNullable<Page['layout']>[number]
type Of<T extends AnyBlock['blockType']> = Extract<AnyBlock, { blockType: T }>

type Link = { label?: string | null; href?: string | null } | null | undefined
const hasLink = (l: Link): l is { label: string; href: string } =>
  Boolean(l?.label && safeHref(l?.href))

/** *үг* → <em>үг</em>. HTML биш, React элемент тул XSS-гүй. */
function emphasize(text: string): React.ReactNode[] {
  return text
    .split(/(\*[^*\n]{1,40}\*)/g)
    .map((part, i) =>
      /^\*[^*]+\*$/.test(part) ? (
        <em key={i}>{part.slice(1, -1)}</em>
      ) : (
        <React.Fragment key={i}>{part}</React.Fragment>
      ),
    )
}

const projectHref = (slug: string) => `/work/${encodeURIComponent(slug)}`

function Hero({ block, first }: { block: Of<'hero'>; first: boolean }) {
  const H = first ? 'h1' : 'h2'
  // Эхний дэлгэцийн блок (LCP): гадна хүрээ scroll-reveal-гүй, гарчиг зөвхөн transform.
  const settings = first ? { ...block.settings, animation: 'off' as const } : block.settings
  return (
    <Section settings={settings}>
      <div className={styles.hero}>
        {block.eyebrow && <p className="eyebrow">{block.eyebrow}</p>}
        {/* LCP элемент: зөвхөн transform хөдөлгөөн (.rise-t), opacity 0-ээс эхлэхгүй. */}
        <H className={`${styles.heroTitle} ${block.settings?.animation === 'off' ? '' : 'rise-t'}`}>
          {emphasize(block.title)}
        </H>
        {block.text && <p className={styles.lead}>{block.text}</p>}
        {(hasLink(block.primary) || hasLink(block.secondary)) && (
          <div className={styles.actions}>
            {hasLink(block.primary) && (
              <Button href={block.primary.href} variant="primary" size="lg" arrow>
                {block.primary.label}
              </Button>
            )}
            {hasLink(block.secondary) && (
              <Button href={block.secondary.href} variant="secondary" size="lg">
                {block.secondary.label}
              </Button>
            )}
          </div>
        )}
        {block.availability && <span className={styles.availability}>{block.availability}</span>}
      </div>
    </Section>
  )
}

function Paths({ block }: { block: Of<'paths'> }) {
  const items = (block.items ?? []).filter((i) => safeHref(i.href))
  if (items.length === 0) return null
  return (
    <Section settings={block.settings} label={block.heading}>
      <BlockHeading>{block.heading}</BlockHeading>
      <ul className={styles.paths}>
        {items.map((item) => (
          <li key={item.id ?? item.href}>
            <a className={`${styles.path} lift`} href={safeHref(item.href)}>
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
        <p className={styles.empty}>Нийтлэгдсэн онцлох төсөл алга.</p>
      ) : (
        <ul className={styles.cards}>
          {list.map((p, i) => (
            <li key={p.slug}>
              <ProjectCard project={p} href={projectHref(p.slug)} priority={i === 0} showCategory />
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
          <IndexRow key={p.slug} project={p} href={projectHref(p.slug)} />
        ))}
      </IndexList>
      {hasLink(block.link) && (
        <div className={styles.more}>
          <Button href={block.link.href} variant="secondary" arrow>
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
            <NoteRow note={n} href={`/notes/${encodeURIComponent(n.slug)}`} />
          </li>
        ))}
      </ul>
    </Section>
  )
}

function RichTextBlock({ block }: { block: Of<'richText'> }) {
  return (
    <Section settings={block.settings}>
      <div className={styles.prose}>
        <RichTextContent data={block.content as unknown as SerializedEditorState} />
      </div>
    </Section>
  )
}

function Cta({ block }: { block: Of<'cta'> }) {
  return (
    <Section settings={block.settings} label={block.heading}>
      <div className={styles.cta}>
        <BlockHeading>{block.heading}</BlockHeading>
        {block.text && <p className={styles.lead}>{block.text}</p>}
        {hasLink(block.link) && (
          <Button
            href={block.link.href}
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
}: {
  blocks: Page['layout'] | null | undefined
  locale: Locale
}) {
  if (!blocks?.length) return null
  return (
    <>
      {blocks.map((block, index) => {
        const key = block.id ?? `${block.blockType}-${index}`
        switch (block.blockType) {
          case 'hero':
            return <Hero key={key} block={block} first={index === 0} />
          case 'paths':
            return <Paths key={key} block={block} />
          case 'featuredProjects':
            return <FeaturedProjects key={key} block={block} locale={locale} />
          case 'projectIndex':
            return <ProjectIndex key={key} block={block} locale={locale} />
          case 'now':
            return <Now key={key} block={block} />
          case 'latestNotes':
            return <LatestNotes key={key} block={block} locale={locale} />
          case 'richText':
            return <RichTextBlock key={key} block={block} />
          case 'cta':
            return <Cta key={key} block={block} />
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
