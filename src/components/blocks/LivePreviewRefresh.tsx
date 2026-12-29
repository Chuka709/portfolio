'use client'

import { RefreshRouteOnSave } from '@payloadcms/live-preview-react'
import { useRouter } from 'next/navigation'

/**
 * Админд хадгалах (autosave) бүрт урьдчилан харах хуудсыг серверээс дахин зурна.
 * Зөвхөн өөрийн домэйноос (serverURL) ирсэн мессежийг хүлээн авна. Зөвхөн /preview-д ачаалагдана.
 */
export function LivePreviewRefresh({ serverURL }: { serverURL: string }) {
  const router = useRouter()
  return <RefreshRouteOnSave refresh={() => router.refresh()} serverURL={serverURL} />
}
