import type { Access, FieldAccess, PayloadRequest } from 'payload'

export const ROLES = ['admin', 'editor'] as const
export type Role = (typeof ROLES)[number]

type MaybeUser = PayloadRequest['user']

export const hasRole = (user: MaybeUser, ...roles: Role[]): boolean => {
  if (!user || user.collection !== 'users') return false
  const userRoles = (user as { roles?: Role[] | null }).roles ?? []
  return userRoles.some((role) => roles.includes(role))
}

/** Хориглох нь анхдагч: зөвхөн admin үүрэгтэй хүн. */
export const isAdmin: Access = ({ req }) => hasRole(req.user, 'admin')

/** Контент засах эрх: admin эсвэл editor. */
export const isStaff: Access = ({ req }) => hasRole(req.user, 'admin', 'editor')

export const isAdminField: FieldAccess = ({ req }) => hasRole(req.user, 'admin')

/** Нэвтрээгүй хүн зөвхөн нийтлэгдсэн хувилбарыг уншина. */
export const publishedOrStaff: Access = ({ req }) => {
  if (hasRole(req.user, 'admin', 'editor')) return true
  return { _status: { equals: 'published' } }
}

/** Admin бүх хэрэглэгчийг, бусад нь зөвхөн өөрийгөө. */
export const adminOrSelf: Access = ({ req }) => {
  if (hasRole(req.user, 'admin')) return true
  if (!req.user) return false
  return { id: { equals: req.user.id } }
}
