import type { Metadata } from 'next'
import React from 'react'

import { FilterGroup } from '@/components/ui/FilterGroup'
import { IndexList, IndexRow } from '@/components/ui/IndexRow'
import { ProjectCard } from '@/components/ui/ProjectCard'
import { ViewToggle } from '@/components/site/ViewToggle'
import { getCategories, getProjectSummaries } from '@/lib/blockData'
import { pageMetadata } from '@/lib/metadata'
import { categoryStyle } from '@/lib/ui'

import styles from './work.module.css'

/** Бүх нийтлэгдсэн төсөл ангиллаар. Static + ISR; шүүлтүүр клиентэд (?cat=), JS-гүй ч бүгд харагдана. */
export const revalidate = 86400

const TITLE = 'Төслүүд'
const DESCRIPTION =
  'Систем, газрын зураг, тоглоом, ном, контент: миний бүтээсэн бүх төсөл ангиллаар.'

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata({ title: TITLE, description: DESCRIPTION, path: '/work' })
}

async function load() {
  try {
    return await Promise.all([getProjectSummaries('mn'), getCategories('mn')])
  } catch (error) {
    if (process.env.NODE_ENV === 'production') throw error
    return [[], []] as const
  }
}

const href = (slug: string) => `/work/${encodeURIComponent(slug)}`

export default async function WorkPage() {
  const [projects, categories] = await load()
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
          {TITLE} <sup className={styles.total}>{projects.length}</sup>
        </h1>
        {groups.length > 0 && <ViewToggle targetId="work-groups" />}
      </div>

      {groups.length === 0 ? (
        <p className="lead">Нийтлэгдсэн төсөл одоогоор алга.</p>
      ) : (
        <>
          <FilterGroup
            targetId="work-groups"
            options={groups.map((g) => ({ category: g.category, count: g.items.length }))}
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
                          priority={i === 0 && category.slug === groups[0].category.slug}
                        />
                      </li>
                    ))}
                  </ul>
                  <div className={styles.list} data-view="list">
                    <IndexList label={category.name}>
                      {items.map((p) => (
                        <IndexRow key={p.slug} project={p} href={href(p.slug)} />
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
