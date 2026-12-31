/**
 * Vercel Web Analytics: cookie-гүй, хувийн мэдээлэлгүй хуудасны үзэлт (аль хуудсыг хэдэн хүн).
 * Скрипт өөрийн домэйноос (/_vercel/insights/script.js) тул CSP 'self'-д багтана, гадны домэйн нэмэхгүй.
 * Зөвхөн Vercel-ийн production-д (local, CI, preview-д 404 ба консолын алдаа гаргахгүйн тулд).
 * Speculation Rules-ээр далд урьдчилан ачаалсан (prerender) хуудсыг харсан болох хүртэл тоолохгүй.
 * Тогтмол мөр, хэрэглэгчийн өгөгдөл орохгүй. Самбар: Vercel → төсөл → Analytics.
 */
export const ANALYTICS_SRC = '/_vercel/insights/script.js'

export const ANALYTICS_SCRIPT =
  '(function(){var w=window,d=document;w.va=w.va||function(){(w.vaq=w.vaq||[]).push(arguments)};' +
  "function l(){var s=d.createElement('script');s.defer=true;s.src='" +
  ANALYTICS_SRC +
  "';d.head.appendChild(s)}" +
  "if(d.prerendering)d.addEventListener('prerenderingchange',l,{once:true});else l()})()"

export const analyticsEnabled = (env: Record<string, string | undefined> = process.env) =>
  env.VERCEL_ENV === 'production' && env.ANALYTICS_DISABLED !== 'true'
