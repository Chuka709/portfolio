'use client'

import { Button, PublishButton } from '@payloadcms/ui'
import type { PublishButtonClientProps } from 'payload'

import { useCanPublish } from './useCanPublish'

/** Хуудас, тэмдэглэлийн «Нийтлэх»: зохиогчид идэвхгүй (ноорог хадгална). */
export function RolePublishButton(props: PublishButtonClientProps) {
  const canPublish = useCanPublish()
  if (canPublish) return <PublishButton {...props} />
  return (
    <Button buttonStyle="primary" disabled size="medium" tooltip="Редактор эсвэл админ нийтэлнэ">
      Нийтлэх эрхгүй
    </Button>
  )
}
