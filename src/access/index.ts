import type { Access, CollectionBeforeOperationHook, FieldAccess, PayloadRequest } from 'payload'
import { Forbidden } from 'payload'

/**
 * Үүрэг (төлөвлөгөөний дагуу):
 *   admin  — бүгд, хэрэглэгч, брэнд, цэс, ангилал, хүсэлт
 *   editor — контент засах, нийтлэх, устгах
 *   author — зөвхөн ноорог бичих; нийтлэх, нийтлэлийг цуцлах, устгах, цаг товлох эрхгүй
 *   viewer — админд зөвхөн харах (ноорог ч), юу ч өөрчлөхгүй
 */
export const ROLES = ['admin', 'editor', 'author', 'viewer'] as const
export type Role = (typeof ROLES)[number]

export const ROLE_LABELS: Record<Role, string> = {
  admin: 'Админ',
  editor: 'Редактор (засах, нийтлэх)',
  author: 'Зохиогч (зөвхөн ноорог)',
  viewer: 'Үзэгч (зөвхөн харах)',
}

type MaybeUser = PayloadRequest['user']

export const hasRole = (user: MaybeUser, ...roles: Role[]): boolean => {
  if (!user || user.collection !== 'users') return false
  const userRoles = (user as { roles?: Role[] | null }).roles ?? []
  return userRoles.some((role) => roles.includes(role))
}

/** Хориглох нь анхдагч: зөвхөн admin үүрэгтэй хүн. */
export const isAdmin: Access = ({ req }) => hasRole(req.user, 'admin')

/** Нийтлэх, устгах эрх: admin эсвэл editor. */
export const isPublisher: Access = ({ req }) => hasRole(req.user, 'admin', 'editor')

/** Контент бичих (ноорог ч): admin, editor, author. */
export const isWriter: Access = ({ req }) => hasRole(req.user, 'admin', 'editor', 'author')

/** Админд нэвтэрч, ноорог харах: бүх үүрэг. */
export const isStaff: Access = ({ req }) => hasRole(req.user, ...ROLES)

export const isAdminField: FieldAccess = ({ req }) => hasRole(req.user, 'admin')

/** Нэвтрээгүй хүн зөвхөн нийтлэгдсэн хувилбарыг уншина. */
export const publishedOrStaff: Access = ({ req }) => {
  if (hasRole(req.user, ...ROLES)) return true
  return { _status: { equals: 'published' } }
}

/** Admin бүх хэрэглэгчийг, бусад нь зөвхөн өөрийгөө. */
export const adminOrSelf: Access = ({ req }) => {
  if (hasRole(req.user, 'admin')) return true
  if (!req.user) return false
  return { id: { equals: req.user.id } }
}

/**
 * Зохиогч зөвхөн ноорог хадгална. Ноорог биш create/update (нийтлэх, нийтлэлийг цуцлах,
 * нийтлэгдсэн баримтыг шууд өөрчлөх, товлосон нийтлэлийг ажиллуулах) бүгд хориотой.
 * Access-аас тусдаа hook: Payload-ийн update access нь draft эсэхийг мэддэггүй.
 */
export const authorsSaveDraftsOnly: CollectionBeforeOperationHook = ({ args, operation, req }) => {
  if (operation !== 'create' && operation !== 'update') return args
  if (args.overrideAccess) return args
  const user = req.user
  if (!user || hasRole(user, 'admin', 'editor') || !hasRole(user, 'author')) return args
  const data = (args.data ?? {}) as { _status?: string }
  if (!args.draft || data._status === 'published') throw new Forbidden(req.t)
  return args
}
