'use client'

import { useAuth } from '@payloadcms/ui'

/** Зохиогч (author) ба үзэгч нийтлэхгүй. Жинхэнэ хамгаалалт серверт (authorsSaveDraftsOnly). */
export function useCanPublish(): boolean {
  const { user } = useAuth()
  const roles = ((user as { roles?: string[] | null } | null)?.roles ?? []) as string[]
  return roles.includes('admin') || roles.includes('editor')
}
