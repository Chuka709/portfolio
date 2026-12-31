/**
 * Өөрийн статистикийн тоолуур (cookie-гүй): хуудас харагдмагц /api/pv руу зам ба гадны эх сурвалжийн
 * домэйныг л илгээнэ. Далд урьдчилан ачаалсан (prerender) хуудсыг харах хүртэл, автомат хөтөч
 * (webdriver)-ийг тоолохгүй. Тогтмол мөр, хэрэглэгчийн өгөгдөл орохгүй.
 */
export const STATS_ENDPOINT = '/api/pv'

export const STATS_SCRIPT =
  '(function(){var d=document,n=navigator,l=location;if(n.webdriver)return;' +
  "function s(){try{var r='';try{var u=new URL(d.referrer);if(u.host!==l.host)r=u.hostname}catch(e){}" +
  "var b=JSON.stringify({p:l.pathname,r:r});if(n.sendBeacon)n.sendBeacon('" +
  STATS_ENDPOINT +
  "',new Blob([b],{type:'text/plain'}));else fetch('" +
  STATS_ENDPOINT +
  "',{method:'POST',body:b,keepalive:true,credentials:'same-origin'})}catch(e){}}" +
  "if(d.prerendering)d.addEventListener('prerenderingchange',s,{once:true});else s()})()"

/** Production build-д (CI-ийн build ч мөн) асна; `STATS_DISABLED=true`-ээр унтраана. */
export const statsEnabled = (env: Record<string, string | undefined> = process.env) =>
  env.NODE_ENV === 'production' && env.STATS_DISABLED !== 'true'
