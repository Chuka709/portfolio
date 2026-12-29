import type { CollectionBeforeChangeHook, CollectionConfig } from 'payload'
import { APIError, Forbidden } from 'payload'

import { adminOrSelf, hasRole, isAdmin, isAdminField, ROLES } from '@/access'

const MIN_PASSWORD_LENGTH = 12

/**
 * Хамгийн анхны хэрэглэгч admin болно; дараа нь үүргийг зөвхөн admin өөрчилнө.
 * Хоосон DB-тэй сайтад хэн ч «эхний admin» болж бүртгүүлэхээс сэргийлж, эхний
 * хэрэглэгчийг зөвхөн seed скрипт (context.allowFirstUser) эсвэл түр
 * ALLOW_FIRST_USER=true үед үүсгэнэ.
 */
const firstUserIsAdmin: CollectionBeforeChangeHook = async ({ data, operation, req }) => {
  if (operation !== 'create') return data
  const { totalDocs } = await req.payload.count({ collection: 'users', overrideAccess: true, req })
  if (totalDocs === 0) {
    const allowed = req.context?.allowFirstUser === true || process.env.ALLOW_FIRST_USER === 'true'
    if (!allowed) throw new Forbidden(req.t)
    return { ...data, roles: ['admin'] }
  }
  if (!data.roles || (Array.isArray(data.roles) && data.roles.length === 0)) {
    return { ...data, roles: ['editor'] }
  }
  return data
}

const enforcePasswordLength: CollectionBeforeChangeHook = ({ data }) => {
  if (typeof data.password === 'string' && data.password.length < MIN_PASSWORD_LENGTH) {
    throw new APIError(
      `Нууц үг дор хаяж ${MIN_PASSWORD_LENGTH} тэмдэгт байна.`,
      400,
      undefined,
      true,
    )
  }
  return data
}

const isProd = process.env.NODE_ENV === 'production'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Хэрэглэгч', plural: 'Хэрэглэгчид' },
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['email', 'name', 'roles'],
    group: 'Тохиргоо',
  },
  auth: {
    // 5 удаа буруу оролдвол 15 минут түгжинэ.
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
    tokenExpiration: 60 * 60 * 2,
    useAPIKey: false,
    removeTokenFromResponses: true,
    cookies: {
      secure: isProd,
      sameSite: 'Lax',
    },
  },
  access: {
    // Admin хэсэгт зөвхөн admin, editor нэвтэрнэ.
    admin: ({ req }) => hasRole(req.user, 'admin', 'editor'),
    create: isAdmin,
    read: adminOrSelf,
    update: adminOrSelf,
    delete: isAdmin,
    unlock: isAdmin,
  },
  hooks: {
    beforeChange: [enforcePasswordLength, firstUserIsAdmin],
  },
  fields: [
    {
      name: 'name',
      label: 'Нэр',
      type: 'text',
      maxLength: 80,
    },
    {
      name: 'roles',
      label: 'Үүрэг',
      type: 'select',
      hasMany: true,
      required: true,
      defaultValue: ['editor'],
      saveToJWT: true,
      options: ROLES.map((role) => ({
        label: role === 'admin' ? 'Админ' : 'Редактор',
        value: role,
      })),
      access: {
        // Хэрэглэгч өөрийн үүргийг өсгөж чадахгүй.
        create: isAdminField,
        update: isAdminField,
      },
    },
  ],
}
