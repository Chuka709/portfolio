import React from 'react'

import { categoryStyle } from '@/lib/ui'

import { FilterGroupClient, type FilterGroupClientProps } from './FilterGroupClient'
import type { CategoryRef } from './types'

export type FilterOption = { category: CategoryRef; count: number }

type Props = Partial<Omit<FilterGroupClientProps, 'options' | 'targetId'>> & {
  targetId: string
  options: FilterOption[]
}

/**
 * Ангиллаар шүүх товчнууд. Сервер компонент: ангиллын өнгийг (тодролын тооцоо), текстийн
 * анхдагч утгыг энд бэлдэж, клиентэд зөвхөн slug, нэр, тоо, style-ийг дамжуулна — хуудасны JS бага.
 */
export function FilterGroup({
  targetId,
  options,
  label = 'Ангиллаар шүүх',
  allLabel = 'Бүгд',
  noun = 'төсөл',
  shownTemplate = '{n} {noun} харагдаж байна',
}: Props) {
  return (
    <FilterGroupClient
      targetId={targetId}
      label={label}
      allLabel={allLabel}
      noun={noun}
      shownTemplate={shownTemplate}
      options={options.map(({ category, count }) => ({
        slug: category.slug,
        name: category.name,
        count,
        style: categoryStyle(category),
      }))}
    />
  )
}
