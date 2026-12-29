import React from 'react'

import { getPublishedProjects } from '@/lib/queries'

// Static + ISR: админаас өөрчлөхөд tag-аар шинэчлэгдэнэ.
export const revalidate = 86400

export default async function HomePage() {
  let projects: Awaited<ReturnType<typeof getPublishedProjects>> = []
  try {
    projects = await getPublishedProjects('mn')
  } catch (error) {
    // Үйлдвэрлэлд алдааг нуухгүй (build унана, ISR хуучин хуудсаа үлдээнэ).
    if (process.env.NODE_ENV === 'production') throw error
    projects = []
  }

  return (
    <div className="wrap" style={{ paddingBlock: 'clamp(48px, 10vw, 144px)' }}>
      <p className="mono">1-р шат · суурь</p>
      <h1
        className="display"
        style={{ fontSize: 'clamp(2.5rem, 7vw, 6rem)', margin: '16px 0 24px' }}
      >
        Систем, газрын зураг, тоглоом, <em>ном</em>
      </h1>
      <p style={{ maxWidth: 560, color: 'var(--muted)' }}>
        Сайтын суурь ажиллаж байна. Хуудсуудыг батлагдсан дизайнаар 4-р шатанд хийнэ.
      </p>
      {projects.length > 0 && (
        <ul style={{ marginTop: 48, padding: 0, listStyle: 'none', display: 'grid', gap: 12 }}>
          {projects.map((p) => (
            <li key={p.id} style={{ borderTop: '1px solid var(--line)', paddingTop: 12 }}>
              <strong>{p.title}</strong> — {p.summary}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
