/**
 * Өнгөний горимын төлөв (client). html[data-theme] байхгүй бол төхөөрөмжийн тохиргоо.
 * Layout-ийн inline скрипт ижил түлхүүрээр ('theme') эхний зурагдалтаас өмнө сэргээнэ.
 */
export type ThemePref = 'system' | 'light' | 'dark'

const KEY = 'theme'
const DARK_QUERY = '(prefers-color-scheme: dark)'

export function subscribeTheme(onChange: () => void) {
  const mq = window.matchMedia(DARK_QUERY)
  const mo = new MutationObserver(onChange)
  mq.addEventListener('change', onChange)
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
  return () => {
    mq.removeEventListener('change', onChange)
    mo.disconnect()
  }
}

export function getThemePref(): ThemePref {
  const t = document.documentElement.dataset.theme
  return t === 'light' || t === 'dark' ? t : 'system'
}

/** Одоо харагдаж буй горим (system үед төхөөрөмжийнх). */
export function getEffectiveTheme(): 'light' | 'dark' {
  const p = getThemePref()
  if (p !== 'system') return p
  return window.matchMedia(DARK_QUERY).matches ? 'dark' : 'light'
}

export function setThemePref(pref: ThemePref) {
  const html = document.documentElement
  if (pref === 'system') delete html.dataset.theme
  else html.dataset.theme = pref
  try {
    if (pref === 'system') localStorage.removeItem(KEY)
    else localStorage.setItem(KEY, pref)
  } catch {
    // localStorage хаалттай (хувийн горим): энэ удаадаа л үйлчилнэ.
  }
}
