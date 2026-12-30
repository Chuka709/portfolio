/**
 * Хуудас ачаалах тэмдэг: сайт MPA тул дотоод холбоос дарахад шинэ баримт ачаална. 300 мс-ийн дотор
 * ирвэл юу ч харагдахгүй (анивчихгүй), удвал html[data-loading] тавьж логотой тэмдэг гаргана
 * (motion.css). Ctrl/⌘/Shift-тэй дарах (шинэ таб), гадны холбоос, татах файл, /api, /admin,
 * ижил хуудасны #хэсэг алгасна. Back/Forward-аар bfcache-аас сэргэхэд (pageshow) нуугдана;
 * шилжилт цуцлагдсан ч 15 с-ийн дараа өөрөө нуугдана. Тогтмол мөр, хэрэглэгчийн өгөгдөл орохгүй.
 */
export const NAV_LOADER_SCRIPT =
  '(function(){var d=document,h=d.documentElement,t,u;function off(){clearTimeout(t);clearTimeout(u);delete h.dataset.loading}' +
  "d.addEventListener('click',function(e){if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;" +
  "var a=e.target instanceof Element?e.target.closest('a[href]'):null;if(!a||(a.target&&a.target!=='_self')||a.hasAttribute('download'))return;" +
  'var l=new URL(a.href,location.href);if(l.origin!==location.origin||/^\\/(api|admin)(\\/|$)/.test(l.pathname)||(l.pathname===location.pathname&&l.search===location.search))return;' +
  "off();t=setTimeout(function(){if(!e.defaultPrevented)h.dataset.loading=''},300);u=setTimeout(off,15000)});" +
  "addEventListener('pageshow',off)})()"

/**
 * Speculation Rules: хулганаар холбоос дээр түр зогсох (утсанд хуруу хүрэх) үед дараагийн хуудсыг
 * далд урьдчилан ачаална, дарахад шууд нээгдэнэ (Chrome, Edge). JS багцад нэмэлт код нэмэхгүй;
 * дэмжихгүй хөтөч энгийнээр ачаална. Админ, API, урьдчилан харах, татах файл, шинэ таб алгасна.
 */
export const SPECULATION_RULES = JSON.stringify({
  prerender: [
    {
      where: {
        and: [
          { href_matches: '/*' },
          {
            not: {
              href_matches: ['/admin', '/admin/*', '/api/*', '/preview/*', '/healthz'],
            },
          },
          { not: { selector_matches: '[download], [target=_blank], [rel~=nofollow]' } },
        ],
      },
      eagerness: 'moderate',
    },
  ],
})
