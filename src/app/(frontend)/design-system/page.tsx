import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import React from 'react'

import { Footer } from '@/components/site/Footer'
import { Header } from '@/components/site/Header'
import { Button } from '@/components/ui/Button'
import { CaseMeta } from '@/components/ui/CaseMeta'
import { CategoryChip } from '@/components/ui/CategoryChip'
import { CheckField, Field, HoneypotField } from '@/components/ui/Field'
import { FilterGroup } from '@/components/ui/FilterGroup'
import { IMAGE_RATIOS, ImageSlot, type ImageRatio } from '@/components/ui/ImageSlot'
import { IndexList, IndexRow } from '@/components/ui/IndexRow'
import { NoteRow } from '@/components/ui/NoteRow'
import { ProjectCard } from '@/components/ui/ProjectCard'
import { StatusLabel } from '@/components/ui/StatusLabel'
import { PROJECT_STATUSES } from '@/lib/projectStatus'

import styles from './page.module.css'
import { CATEGORIES, NOTES, PROJECTS } from './sample'

/**
 * Дизайн системийн үзүүлэн: бүх токен, бүрэлдэхүүн хэсгийг нэг дор. Хөгжүүлэлт ба Vercel
 * preview-д л нээгдэнэ; үйлдвэрлэлийн build-д 404 (VERCEL_ENV=production).
 */
export const dynamic = 'force-static'

export const metadata: Metadata = {
  title: 'Дизайн систем',
  robots: { index: false, follow: false },
}

const COLORS = [
  ['--bg', 'Хуудасны дэвсгэр'],
  ['--surface', 'Хэсгийн дэвсгэр'],
  ['--card', 'Карт, маягт'],
  ['--line', 'Зураас'],
  ['--line-strong', 'Маягтын хүрээ'],
  ['--muted', 'Туслах текст'],
  ['--ink', 'Үндсэн текст'],
  ['--focus', 'Фокус'],
  ['--danger', 'Алдаа'],
  ['--cat-system', 'Систем'],
  ['--cat-map', 'Газрын зураг'],
  ['--cat-game', 'Тоглоом'],
  ['--cat-content', 'Ном, контент'],
] as const

const TYPE = [
  ['--text-display', 'Display 40 → 96', 'display'],
  ['--text-h1', 'H1 40 → 72', 'display'],
  ['--text-h2', 'H2 28 → 44', 'display'],
  ['--text-h3', 'H3 20 · Manrope 600', 'body'],
  ['--text-lead', 'Lead 17 → 20', 'body'],
  ['--text-body', 'Body 16 · Manrope 400', 'body'],
  ['--text-xs', 'Meta 13', 'body'],
] as const

const SPACES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]

function Section({ n, title, children }: { n: string; title: string; children: React.ReactNode }) {
  return (
    <section className={styles.section} aria-labelledby={`ds-${n}`}>
      <h2 id={`ds-${n}`} className={styles.sectionHead}>
        <span className={styles.sectionNum}>{n}</span>
        {title}
      </h2>
      {children}
    </section>
  )
}

export default function DesignSystemPage() {
  if (process.env.VERCEL_ENV === 'production') notFound()

  const counts = CATEGORIES.map((category) => ({
    category,
    count: PROJECTS.filter((p) => p.category?.slug === category.slug).length,
  }))

  return (
    <>
      <Header active="work" altLangHref="/en" />
      <div className={`wrap ${styles.page}`}>
        <p className="eyebrow">2-р шат · дизайн систем</p>
        <h1 className="display text-display rise-t" style={{ margin: '12px 0 16px' }}>
          Систем, газрын зураг, тоглоом, <em>ном</em>
        </h1>
        <p className="lead">
          Бүх өнгө, хэмжээ, хөдөлгөөн src/styles/tokens.css-д. Энэ хуудас хөгжүүлэлт, preview-д л
          харагдана.
        </p>

        <Section n="01" title="Өнгө">
          <div className={styles.swatches}>
            {COLORS.map(([token, label]) => (
              <div key={token} className={styles.swatch}>
                <span className={styles.chip} style={{ background: `var(${token})` }} />
                <strong>{label}</strong>
                <code className="mono muted">{token}</code>
              </div>
            ))}
          </div>
        </Section>

        <Section n="02" title="Үсэг">
          <div className={styles.stack}>
            {TYPE.map(([token, label, family]) => (
              <div key={token}>
                <span className="mono muted">{label}</span>
                <p
                  className={family === 'display' ? 'display' : undefined}
                  style={{ margin: 0, fontSize: `var(${token})` }}
                >
                  Өөрийн газрын зураг, <em>Үүл</em> ба Өнгө
                </p>
              </div>
            ))}
            <p className="mono">Mono · 47.92°N 106.92°E · 2026 · Ашиглалтад</p>
          </div>
        </Section>

        <Section n="03" title="Зай ба булан">
          <div className={styles.stack}>
            {SPACES.map((s) => (
              <div key={s} className={styles.row}>
                <code className="mono muted" style={{ width: 96 }}>
                  --space-{s}
                </code>
                <span className={styles.spaceBar} style={{ width: `var(--space-${s})` }} />
              </div>
            ))}
          </div>
        </Section>

        <Section n="04" title="Товч">
          <div className={styles.stack}>
            <div className={styles.row}>
              <Button>Үндсэн</Button>
              <Button variant="secondary">Хоёрдогч</Button>
              <Button href="/contact" arrow>
                Холбоос
              </Button>
              <Button href="https://github.com" variant="secondary" arrow>
                Гадаад холбоос
              </Button>
              <Button disabled>Идэвхгүй</Button>
            </div>
            <div className={`${styles.row} ${styles.dark}`}>
              <Button variant="inverse" size="lg" arrow>
                Төсөл ярилцах
              </Button>
              <Button variant="ghostInverse" size="lg">
                Имэйл хуулах
              </Button>
            </div>
          </div>
        </Section>

        <Section n="05" title="Ангилал ба төлөв">
          <div className={styles.stack}>
            <div className={styles.row}>
              {CATEGORIES.map((c) => (
                <CategoryChip key={c.slug} category={c} />
              ))}
            </div>
            <div className={styles.row}>
              {PROJECT_STATUSES.map((s) => (
                <StatusLabel key={s.value} status={s.value} />
              ))}
            </div>
          </div>
        </Section>

        <Section n="06" title="Шүүлтүүр ба төслийн карт">
          <FilterGroup targetId="ds-cards" options={counts} />
          <div id="ds-cards" className={styles.cards} style={{ marginTop: 24 }}>
            {PROJECTS.map((p, i) => (
              <ProjectCard
                key={p.slug}
                project={p}
                href={`/work/${p.slug}`}
                showCategory={i % 2 === 1}
              />
            ))}
          </div>
        </Section>

        <Section n="07" title="Индекс мөр">
          <IndexList label="Төслүүд">
            {PROJECTS.slice(0, 4).map((p) => (
              <IndexRow key={p.slug} project={p} href={`/work/${p.slug}`} />
            ))}
          </IndexList>
        </Section>

        <Section n="08" title="Кейсийн мета">
          <CaseMeta
            items={[
              { label: 'Миний үүрэг', value: 'Архитектур, бүрэн стек' },
              { label: 'Баг', value: 'Ганцаараа' },
              { label: 'Хугацаа', value: '2026.03 — одоо' },
              { label: 'Стек', value: 'Java, Kafka, ClickHouse, NestJS, Next.js, MapLibre' },
              {
                label: 'Холбоос',
                links: [
                  { label: 'Демо', href: 'https://example.com' },
                  { label: 'Аюултай холбоос (харагдахгүй)', href: 'javascript:alert(1)' },
                ],
              },
            ]}
          />
        </Section>

        <Section n="09" title="Зургийн слот">
          <div className={styles.ratios}>
            {(Object.keys(IMAGE_RATIOS) as ImageRatio[]).map((r) => (
              <div key={r} className={styles.stack} style={{ gap: 8 }}>
                <ImageSlot
                  alt={`${r} харьцаа`}
                  ratio={r}
                  sizes="160px"
                  emptyLabel={IMAGE_RATIOS[r]}
                />
                <code className="mono muted">{r}</code>
              </div>
            ))}
          </div>
        </Section>

        <Section n="10" title="Тэмдэглэлийн мөр">
          <div style={{ borderTop: '1px solid var(--ink)' }}>
            {NOTES.map((n) => (
              <NoteRow key={n.slug} note={n} href={`/notes/${n.slug}`} />
            ))}
          </div>
        </Section>

        <Section n="11" title="Маягтын талбар">
          <form className={styles.form} action="#" aria-label="Жишээ маягт">
            <Field label="Нэр" name="name" autoComplete="name" maxLength={80} />
            <Field
              label="Имэйл"
              name="email"
              type="email"
              autoComplete="email"
              maxLength={120}
              error="Имэйл хаягаа шалгана уу."
              defaultValue="chuka@"
            />
            <Field
              as="select"
              label="Сэдэв"
              name="topic"
              options={[
                { value: 'project', label: 'Төсөл' },
                { value: 'job', label: 'Ажлын санал' },
                { value: 'other', label: 'Бусад' },
              ]}
            />
            <Field
              as="textarea"
              label="Мессеж"
              name="message"
              maxLength={2000}
              hint="2000 тэмдэгт хүртэл."
            />
            <Field label="Компани" name="company" optional maxLength={80} />
            <CheckField
              name="consent"
              required
              label="Хариу авахын тулд мэдээллээ хадгалахыг зөвшөөрч байна."
            />
            <HoneypotField />
            <div>
              <Button type="submit" size="lg" arrow>
                Илгээх
              </Button>
            </div>
          </form>
        </Section>

        <Section n="12" title="Хөдөлгөөн">
          <p className="lead" style={{ marginTop: 0 }}>
            Footer-ийн «Хөдөлгөөнийг багасгах» эсвэл төхөөрөмжийн тохиргоогоор бүгд зогсоно.
          </p>
          <div className={styles.motionDemo}>
            {['rise', 'lift', 'reveal'].map((c, i) => (
              <div
                key={c}
                className={`${styles.motionCard} ${c}`}
                style={{ '--d': `${i * 120}ms` } as React.CSSProperties}
              >
                <code className="mono">.{c}</code>
              </div>
            ))}
          </div>
        </Section>
      </div>
      <Footer
        email="hello@example.com"
        socials={[
          { label: 'GitHub', url: 'https://github.com/' },
          { label: 'Аюултай (харагдахгүй)', url: 'javascript:alert(1)' },
        ]}
      />
    </>
  )
}
