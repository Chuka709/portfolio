import type { CheckboxField } from 'payload'

/**
 * Англи хувилбарыг тусад нь нийтлэх сонголт (хэлнээс хамаарахгүй, нэг утга).
 * Сонгоогүй бол баримт монголоор нийтлэгдсэн ч англи сайт, sitemap, hreflang, хэл солих
 * товч, RSS, хайлтад орохгүй. Сонгосон ч англи нэр (төсөлд товч тайлбар) хоосон бол харагдахгүй.
 */
export const publishEnField = (needs: string): CheckboxField => ({
  name: 'publishEn',
  label: 'Англиар нийтлэх',
  type: 'checkbox',
  defaultValue: false,
  admin: {
    position: 'sidebar',
    description: `Англи хувилбар бэлэн болсон үед сонгоно. Англи ${needs} хоосон бол англи сайтад харагдахгүй.`,
  },
})
