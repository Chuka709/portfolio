import { DefaultTemplate } from '@payloadcms/next/templates'
import { Gutter } from '@payloadcms/ui'
import { redirect } from 'next/navigation'
import type { AdminViewServerProps, Payload } from 'payload'
import React from 'react'

import { hasRole, ROLES } from '@/access'
import { bucket, change, getStats, RANGES, rangeOf, type Row } from '@/lib/stats/query'

import { StatsTrend, type TrendPoint } from './StatsTrend'

/**
 * Админ → «Статистик» (/admin/stats). Өөрийн cookie-гүй тоолуурын (lib/stats) өгөгдөл:
 * үзэлт, зочин, өдрийн график, хамгийн их үзсэн хуудас, улс, төхөөрөмж, эх сурвалж.
 * Нэвтэрсэн ажилтанд л; хүсэлт бүрт DB-ээс (нийтийн сайтад нөлөөгүй).
 */
const DEVICE: Record<string, string> = { mobile: 'Утас', tablet: 'Таблет', desktop: 'Компьютер' }
const STATIC_PATHS: Record<string, string> = {
  '/': 'Нүүр',
  '/work': 'Төслүүд',
  '/notes': 'Тэмдэглэл',
  '/contact': 'Холбоо барих',
}
const RANGE_LABEL: Record<number, string> = {
  7: '7 хоног',
  30: '30 хоног',
  90: '3 сар',
  365: '1 жил',
}

const fmt = (n: number) => n.toLocaleString('en-US')
const monthDay = (day: string) => `${day.slice(5, 7)}.${day.slice(8, 10)}`

async function pathLabels(payload: Payload, keys: string[]): Promise<Map<string, string>> {
  const slugOf = (k: string, section: string) =>
    k.replace(/^\/en/, '').startsWith(`/${section}/`) ? k.replace(/^\/en/, '').split('/')[2] : null
  const projectSlugs = keys.map((k) => slugOf(k, 'work')).filter((s): s is string => !!s)
  const noteSlugs = keys.map((k) => slugOf(k, 'notes')).filter((s): s is string => !!s)
  const pageSlugs = keys
    .map((k) => k.replace(/^\/en/, '').split('/'))
    .filter((p) => p.length === 2 && p[1] && !(`/${p[1]}` in STATIC_PATHS))
    .map((p) => p[1])
  const find = async (collection: 'projects' | 'posts' | 'pages', slugs: string[]) =>
    slugs.length
      ? (
          await payload.find({
            collection,
            locale: 'mn',
            depth: 0,
            limit: slugs.length,
            pagination: false,
            where: { slug: { in: slugs } },
            select: { title: true, slug: true },
          })
        ).docs.map((d) => [d.slug as string, (d.title as string) || (d.slug as string)] as const)
      : []
  const [projects, posts, pages] = await Promise.all([
    find('projects', projectSlugs),
    find('posts', noteSlugs),
    find('pages', pageSlugs),
  ])
  const title = {
    work: new Map(projects),
    notes: new Map(posts),
    page: new Map(pages),
  }
  const out = new Map<string, string>()
  for (const k of keys) {
    const en = k === '/en' || k.startsWith('/en/')
    const p = en ? k.slice(3) || '/' : k
    const [, a, b] = p.split('/')
    let label = STATIC_PATHS[p]
    if (!label && b && (a === 'work' || a === 'notes')) label = title[a].get(b) ?? b
    if (!label && a) label = title.page.get(a) ?? a
    out.set(k, `${label ?? p}${en ? ' · EN' : ''}`)
  }
  return out
}

function countryName(code: string): string {
  if (code === '??') return 'Тодорхойгүй'
  try {
    return new Intl.DisplayNames(['mn', 'en'], { type: 'region' }).of(code) ?? code
  } catch {
    return code
  }
}

function Delta({ cur, prev }: { cur: number; prev: number }) {
  const c = change(cur, prev)
  if (c === null) return <span className="pf-stats-delta">Өмнөх үетэй харьцуулах өгөгдөлгүй</span>
  const dir = c > 0 ? 'up' : c < 0 ? 'down' : 'flat'
  return (
    <span className="pf-stats-delta" data-dir={dir}>
      <span aria-hidden="true">{dir === 'up' ? '↑' : dir === 'down' ? '↓' : '→'}</span>{' '}
      {c > 0 ? '+' : ''}
      {c}% өмнөх үеэс
    </span>
  )
}

function BarList({
  title,
  unit,
  rows,
  label,
  empty,
}: {
  title: string
  unit: string
  rows: Row[]
  label: (key: string) => string
  empty: string
}) {
  const max = Math.max(1, ...rows.map((r) => r.value))
  const total = rows.reduce((s, r) => s + r.value, 0)
  return (
    <section className="pf-stats-card" aria-label={title}>
      <header className="pf-stats-card__head">
        <h3>{title}</h3>
        <span>{unit}</span>
      </header>
      {rows.length ? (
        <ol className="pf-stats-bars">
          {rows.map((r) => (
            <li key={r.key}>
              <span
                className="pf-stats-bars__fill"
                style={{ width: `${(r.value / max) * 100}%` }}
              />
              <span className="pf-stats-bars__label" title={r.key}>
                {label(r.key)}
              </span>
              <span className="pf-stats-bars__value">
                {fmt(r.value)}
                <small>{total ? ` ${Math.round((r.value / total) * 100)}%` : ''}</small>
              </span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="pf-stats-empty">{empty}</p>
      )}
    </section>
  )
}

export async function StatsView({ initPageResult, params, searchParams }: AdminViewServerProps) {
  const { req, permissions, visibleEntities, locale } = initPageResult
  if (!req.user) redirect('/admin/login?redirect=%2Fadmin%2Fstats')
  const allowed = hasRole(req.user, ...ROLES)

  const range = rangeOf(searchParams?.range)
  const stats = allowed ? await getStats(req.payload, range) : null
  const labels = stats
    ? await pathLabels(
        req.payload,
        stats.paths.map((p) => p.key),
      )
    : new Map()
  const points: TrendPoint[] = stats
    ? bucket(stats.daily, range).map((d) => ({
        label: range >= 90 ? `${d.day} -ээс` : d.day,
        short: monthDay(d.day),
        views: d.views,
        visitors: d.visitors,
      }))
    : []
  const perVisitor =
    stats && stats.totals.visitors ? (stats.totals.views / stats.totals.visitors).toFixed(1) : '0'

  return (
    <DefaultTemplate
      i18n={req.i18n}
      locale={locale}
      params={params}
      payload={req.payload}
      permissions={permissions}
      searchParams={searchParams}
      user={req.user}
      visibleEntities={visibleEntities}
      req={req}
    >
      <Gutter className="pf-stats">
        <header className="pf-stats__head">
          <div>
            <h1>Статистик</h1>
            <p>
              Cookie-гүй, хувийн мэдээлэлгүй тоолуур. Зочныг өдөр бүр давхардаагүйгээр тоолно; таны
              өөрийн (админд нэвтэрсэн) үзэлт, ботыг тоолохгүй.
            </p>
          </div>
          <nav className="pf-stats-range" aria-label="Хугацаа">
            {RANGES.map((r) => (
              <a
                key={r}
                href={`/admin/stats?range=${r}`}
                aria-current={r === range ? 'page' : undefined}
              >
                {RANGE_LABEL[r]}
              </a>
            ))}
          </nav>
        </header>

        {!stats ? (
          <p className="pf-stats-empty">Энэ хуудсыг харах эрхгүй байна.</p>
        ) : (
          <>
            <p className="pf-stats__period">
              {stats.from} — {stats.to} (Улаанбаатарын цагаар)
            </p>
            <div className="pf-stats-kpis">
              <section className="pf-stats-kpi">
                <h2>
                  <i className="pf-stats-key pf-stats-key--views" aria-hidden="true" />
                  Үзэлт
                </h2>
                <p className="pf-stats-kpi__value">{fmt(stats.totals.views)}</p>
                <Delta cur={stats.totals.views} prev={stats.previous.views} />
              </section>
              <section className="pf-stats-kpi">
                <h2>
                  <i className="pf-stats-key pf-stats-key--visitors" aria-hidden="true" />
                  Зочин
                </h2>
                <p className="pf-stats-kpi__value">{fmt(stats.totals.visitors)}</p>
                <Delta cur={stats.totals.visitors} prev={stats.previous.visitors} />
              </section>
              <section className="pf-stats-kpi">
                <h2>Нэг зочин дунджаар</h2>
                <p className="pf-stats-kpi__value">{perVisitor}</p>
                <span className="pf-stats-delta">хуудас үзсэн</span>
              </section>
            </div>

            <section className="pf-stats-card pf-stats-card--wide" aria-label="Өдөр бүрийн үзэлт">
              <header className="pf-stats-card__head">
                <h3>
                  {range >= 90 ? 'Үзэлт ба зочин (бүлэглэсэн)' : 'Өдөр бүрийн үзэлт ба зочин'}
                </h3>
                <span className="pf-stats-legend">
                  <span>
                    <i className="pf-stats-key pf-stats-key--views" aria-hidden="true" /> Үзэлт
                  </span>
                  <span>
                    <i className="pf-stats-key pf-stats-key--visitors" aria-hidden="true" /> Зочин
                  </span>
                </span>
              </header>
              {stats.totals.views ? (
                <StatsTrend points={points} />
              ) : (
                <p className="pf-stats-empty">
                  Энэ хугацаанд үзэлт бүртгэгдээгүй байна. Сайтыг нээлт хийсний дараа (noindex
                  унтарсны дараа) тоо өсөж эхэлнэ.
                </p>
              )}
              <details className="pf-stats-table">
                <summary>Хүснэгтээр харах</summary>
                <table>
                  <thead>
                    <tr>
                      <th scope="col">Өдөр</th>
                      <th scope="col">Үзэлт</th>
                      <th scope="col">Зочин</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...stats.daily].reverse().map((d) => (
                      <tr key={d.day}>
                        <th scope="row">{d.day}</th>
                        <td>{fmt(d.views)}</td>
                        <td>{fmt(d.visitors)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </details>
            </section>

            <div className="pf-stats-grid2">
              <BarList
                title="Хамгийн их үзсэн хуудас"
                unit="үзэлт"
                rows={stats.paths}
                label={(k) => labels.get(k) ?? k}
                empty="Одоогоор үзэлт алга."
              />
              <BarList
                title="Хаанаас орж ирсэн"
                unit="зочин"
                rows={stats.referrers}
                label={(k) => (k === 'google' ? 'Google хайлт' : k)}
                empty="Гадны холбоосоор орж ирсэн зочин алга (шууд хаягаар орсон)."
              />
              <BarList
                title="Улс"
                unit="зочин"
                rows={stats.countries}
                label={countryName}
                empty="Одоогоор зочин алга."
              />
              <BarList
                title="Төхөөрөмж"
                unit="зочин"
                rows={stats.devices}
                label={(k) => DEVICE[k] ?? k}
                empty="Одоогоор зочин алга."
              />
            </div>
          </>
        )}
      </Gutter>
    </DefaultTemplate>
  )
}
