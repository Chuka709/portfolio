import type { Metadata } from 'next'
import React from 'react'

import { ViewToggle } from '@/components/site/ViewToggle'
import { FilterGroup } from '@/components/ui/FilterGroup'
import { IndexList, IndexRow } from '@/components/ui/IndexRow'
import { ProjectCard } from '@/components/ui/ProjectCard'
import { localePath, t, type Locale } from '@/i18n'
import { getCategories, getProjectSummaries } from '@/lib/blockData'
import { pageMetadata } from '@/lib/metadata'
import { ogPath } from '@/lib/og/path'
import { categoryStyle } from '@/lib/ui'

import styles from './work.module.css'

/** Бүх нийтлэгдсэн төсөл ангиллаар. Шүүлтүүр клиентэд (?cat=), JS-гүй ч бүгд харагдана. */
export function workMetadata(locale: Locale): Promise<Metadata> {
  const d = t(locale).work
  return pageMetadata({
    locale,
    title: d.title,
    description: d.description,
    path: localePath(locale, '/work'),
    card: ogPath(locale, 'work'),
    languages: { mn: '/work', en: '/en/work' },
  })
}

async function load(locale: Locale) {
  try {
    return await Promise.all([getProjectSummaries(locale), getCategories(locale)])
  } catch (error) {
    if (process.env.NODE_ENV === 'production') throw error
    return [[], []] as const
  }
}

export async function WorkView({ locale }: { locale: Locale }) {
  const d = t(locale)
  const [projects, categories] = await load(locale)
  const href = (slug: string) => localePath(locale, `/work/${encodeURIComponent(slug)}`)
  const groups = categories
    .map((category) => ({
      category,
      items: projects.filter((p) => p.category?.slug === category.slug),
    }))
    .filter((g) => g.items.length > 0)

  return (
    <div className={`wrap ${styles.page}`}>
      <div className={styles.head}>
        <h1 className={`display ${styles.title}`}>
          {d.work.title} <sup className={styles.total}>{projects.length}</sup>
        </h1>
        {groups.length > 0 && (
          <ViewToggle
            targetId="work-groups"
            labels={{ group: d.view.label, cards: d.view.cards, list: d.view.list }}
          />
        )}
      </div>

      {groups.length === 0 ? (
        <p className="lead">{d.work.empty}</p>
      ) : (
        <>
          <FilterGroup
            targetId="work-groups"
            options={groups.map((g) => ({ category: g.category, count: g.items.length }))}
            label={d.filter.label}
            allLabel={d.filter.all}
            noun={d.work.noun}
            shownTemplate={d.filter.shown}
          />
          <div id="work-groups" className={styles.groups}>
            {groups.map(({ category, items }) => (
              <section
                key={category.slug}
                className={styles.group}
                data-cat={category.slug}
                aria-labelledby={`cat-${category.slug}`}
                style={categoryStyle(category)}
              >
                <div className={styles.groupHead}>
                  <span className={styles.swatch} aria-hidden="true" />
                  <h2 id={`cat-${category.slug}`} className={styles.groupTitle}>
                    {category.name}
                  </h2>
                  <span className={styles.count}>{items.length}</span>
                  <span className={styles.rule} aria-hidden="true" />
                </div>
                <div>
                  <ul className={styles.cards} data-view="cards">
                    {items.map((p, i) => (
                      <li key={p.slug}>
                        <ProjectCard
                          project={p}
                          href={href(p.slug)}
                          locale={locale}
                          priority={i === 0 && category.slug === groups[0].category.slug}
                        />
                      </li>
                    ))}
                  </ul>
                  <div className={styles.list} data-view="list">
                    <IndexList label={category.name}>
                      {items.map((p) => (
                        <IndexRow key={p.slug} project={p} href={href(p.slug)} locale={locale} />
                      ))}
                    </IndexList>
                  </div>
                </div>
              </section>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
