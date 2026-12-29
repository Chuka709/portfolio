'use client'

import { useLocale } from '@payloadcms/ui'

import { useProjectCompleteness } from './useProjectCompleteness'

/** Sidebar-ын «Бүрэн байдал» самбар: 14 зүйл, зургийн загварын зөрчил. */
export function ProjectCompleteness() {
  const { items, done, total, mediaErrors, complete, loadingMedia } = useProjectCompleteness()
  const locale = useLocale()
  const missing = items.filter((i) => !i.done)

  return (
    <section className="pf-completeness" aria-labelledby="pf-completeness-title">
      <h4 id="pf-completeness-title" className="pf-completeness__title">
        Бүрэн байдал{' '}
        <span className="pf-completeness__count" data-complete={complete || undefined}>
          {done} / {total}
        </span>
      </h4>
      <progress className="pf-completeness__bar" max={total} value={done}>
        {done} / {total}
      </progress>
      {locale?.code && locale.code !== 'mn' ? (
        <p className="pf-completeness__note">
          Монгол хувилбар заавал бүрэн байна; англи хувилбарт нэр, товч тайлбар хангалттай.
        </p>
      ) : null}
      {complete ? (
        <p className="pf-completeness__ok">✓ Нийтлэхэд бэлэн.</p>
      ) : (
        <ul className="pf-completeness__list">
          {missing.map((i) => (
            <li key={i.key}>
              {i.label} дутуу{i.hint ? ` · ${i.hint}` : ''}
            </li>
          ))}
          {mediaErrors.map((e, idx) => (
            <li key={`m${idx}`} className="pf-completeness__error">
              {e.message}
            </li>
          ))}
        </ul>
      )}
      {loadingMedia ? (
        <p className="pf-completeness__note">Зургийн мэдээллийг шалгаж байна…</p>
      ) : null}
    </section>
  )
}
