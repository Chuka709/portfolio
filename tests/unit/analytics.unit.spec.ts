import { describe, expect, it } from 'vitest'

import { ANALYTICS_SCRIPT, ANALYTICS_SRC, analyticsEnabled } from '@/lib/analytics'

/** Скриптийг хуурамч document дээр ажиллуулна. */
function run(prerendering: boolean) {
  const appended: { src: string; defer: boolean }[] = []
  const listeners: Record<string, () => void> = {}
  const doc = {
    prerendering,
    createElement: () => ({ src: '', defer: false }),
    head: { appendChild: (s: { src: string; defer: boolean }) => appended.push(s) },
    addEventListener: (type: string, fn: () => void) => (listeners[type] = fn),
  }
  const win: Record<string, unknown> = {}
  new Function('window', 'document', ANALYTICS_SCRIPT)(win, doc)
  return { appended, listeners, win }
}

describe('зочдын статистик (Vercel Web Analytics)', () => {
  it('зөвхөн өөрийн домэйны скрипт, defer', () => {
    const { appended, win } = run(false)
    expect(appended).toEqual([{ src: ANALYTICS_SRC, defer: true }])
    expect(ANALYTICS_SRC.startsWith('/_vercel/')).toBe(true)
    expect(ANALYTICS_SCRIPT).not.toMatch(/https?:/)
    expect(typeof win.va).toBe('function')
  })

  it('далд урьдчилан ачаалсан хуудсыг харах хүртэл тоолохгүй', () => {
    const { appended, listeners } = run(true)
    expect(appended).toHaveLength(0)
    listeners.prerenderingchange()
    expect(appended).toHaveLength(1)
  })

  it('зөвхөн Vercel production-д асна', () => {
    expect(analyticsEnabled({ VERCEL_ENV: 'production' })).toBe(true)
    expect(analyticsEnabled({ VERCEL_ENV: 'preview' })).toBe(false)
    expect(analyticsEnabled({})).toBe(false)
    expect(
      analyticsEnabled({
        VERCEL_ENV: 'production',
        ANALYTICS_DISABLED: 'true',
      }),
    ).toBe(false)
  })
})
