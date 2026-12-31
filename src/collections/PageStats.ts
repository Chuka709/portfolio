import type { CollectionConfig } from 'payload'

import { isStaff } from '@/access'

/**
 * Зочдын статистик (өдөр бүрийн нийлбэр). Нэг мөр = нэг өдөр × төрөл × түлхүүр:
 *   total/views, total/visitors · path/<зам> (үзэлт) · country/<ISO> · device/<төрөл> · referrer/<домэйн> (зочин).
 * Хувь хүний мөр, IP, cookie хадгалахгүй. Зөвхөн /api/pv (lib/stats/collect) SQL-ээр нэмнэ;
 * админы «Статистик» хуудас уншина. Админы цэсэнд харагдахгүй.
 */
export const PageStats: CollectionConfig = {
  slug: 'page-stats',
  labels: { singular: 'Статистик', plural: 'Статистик' },
  timestamps: false,
  admin: { hidden: true },
  access: {
    read: isStaff,
    create: () => false,
    update: () => false,
    delete: () => false,
  },
  indexes: [{ fields: ['day', 'kind', 'key'], unique: true }],
  fields: [
    // Улаанбаатарын цагаар YYYY-MM-DD.
    { name: 'day', type: 'text', required: true, maxLength: 10 },
    { name: 'kind', type: 'text', required: true, maxLength: 16 },
    { name: 'key', type: 'text', required: true, maxLength: 120 },
    { name: 'views', type: 'number', required: true, defaultValue: 0 },
  ],
}

/**
 * Өдрийн давхардаагүй зочныг тоолох түр hash (IP + хөтөч + өдөр, PAYLOAD_SECRET-ээр HMAC).
 * Өдөр бүр өөр давс тул өдөр хооронд холбогдохгүй; 2 хоногоос хуучныг устгана. Зочин тутмын
 * өдрийн үзэлтийн хязгаарт (бот, хуурамч хүсэлт) мөн хэрэглэнэ.
 */
export const StatVisitors: CollectionConfig = {
  slug: 'stat-visitors',
  timestamps: false,
  admin: { hidden: true },
  access: {
    read: () => false,
    create: () => false,
    update: () => false,
    delete: () => false,
  },
  indexes: [{ fields: ['day', 'hash'], unique: true }],
  fields: [
    { name: 'day', type: 'text', required: true, maxLength: 10 },
    { name: 'hash', type: 'text', required: true, maxLength: 32 },
    { name: 'views', type: 'number', required: true, defaultValue: 1 },
  ],
}
