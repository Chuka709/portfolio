'use client'

import { Button, PublishButton } from '@payloadcms/ui'
import type { PublishButtonClientProps } from 'payload'

import { useCanPublish } from './useCanPublish'
import { useProjectCompleteness } from './useProjectCompleteness'

/**
 * Загвар бүрэн биш үед «Нийтлэх» идэвхгүй, хэдэн зүйл дутуу байгааг хэлнэ.
 * Энэ нь зөвхөн тусламж; жинхэнэ хамгаалалт серверийн enforceProjectTemplate hook.
 */
export function ProjectPublishButton(props: PublishButtonClientProps) {
  const { complete, done, total, mediaErrors } = useProjectCompleteness()
  const canPublish = useCanPublish()
  if (!canPublish) {
    return (
      <Button buttonStyle="primary" disabled size="medium" tooltip="Редактор эсвэл админ нийтэлнэ">
        Нийтлэх эрхгүй
      </Button>
    )
  }
  if (complete) return <PublishButton {...props} />
  const missing = total - done + mediaErrors.length
  return (
    <Button buttonStyle="primary" disabled size="medium" tooltip="Бүрэн байдлын самбарыг харна уу">
      Нийтлэх · {missing} дутуу
    </Button>
  )
}
