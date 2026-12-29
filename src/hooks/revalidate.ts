import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  GlobalAfterChangeHook,
} from 'payload'
import { revalidatePath, revalidateTag } from 'next/cache'

/**
 * Нийтийн хуудсууд static + ISR. Админаас өөрчлөхөд зөвхөн холбогдох tag-ийг шинэчилнэ.
 * Seed, migrate, тест зэрэг Next.js-ийн гадна ажиллах үед revalidate дуудахгүй.
 */
const safeRevalidate = (tags: string[], paths: string[] = []) => {
  if (process.env.PAYLOAD_DISABLE_REVALIDATE === 'true') return
  try {
    for (const tag of tags) revalidateTag(tag, 'max')
    for (const p of paths) revalidatePath(p)
  } catch {
    // Next.js-ийн request context-оос гадуур (CLI, тест) ажиллаж байна.
  }
}

export const revalidateCollection =
  (
    tag: string,
    pathFor?: (doc: Record<string, unknown>) => string | undefined,
  ): CollectionAfterChangeHook =>
  ({ doc, previousDoc }) => {
    const paths = [pathFor?.(doc), previousDoc ? pathFor?.(previousDoc) : undefined].filter(
      (p): p is string => Boolean(p),
    )
    safeRevalidate([tag], paths)
    return doc
  }

export const revalidateCollectionDelete =
  (tag: string): CollectionAfterDeleteHook =>
  ({ doc }) => {
    safeRevalidate([tag])
    return doc
  }

export const revalidateGlobal =
  (tag: string): GlobalAfterChangeHook =>
  ({ doc }) => {
    safeRevalidate([tag])
    return doc
  }
