import { expect, test, type ConsoleMessage, type Page } from '@playwright/test'

/**
 * Жинхэнэ Chrome дээрх шалгалт (5-р шат). Өгөгдөл: tests/fixtures/e2e.ts.
 * Хуудас бүрийг 3 өргөнөөр, цайвар ба бараан горимоор нээж:
 *  - консолын алдаа (CSP зөрчил, hydration, JS алдаа) байхгүй,
 *  - хэвтээ гүйлгээ (агуулга дэлгэцээс гарах) байхгүй,
 *  - бүтэн хуудасны зургийг test-results/screens/-д хадгална (CI artifact, нүдэн шалгалтад).
 */
const PAGES = [
  ['home', '/'],
  ['work', '/work'],
  ['case', '/work/nomada'],
  ['case-2', '/work/trap-mail'],
  ['notes', '/notes'],
  ['note', '/notes/supabase-free-tier'],
  ['contact', '/contact'],
  ['about', '/about'],
  ['404', '/no-such-page'],
  ['en-home', '/en'],
  ['en-work', '/en/work'],
  ['en-case', '/en/work/nomada'],
  ['en-notes', '/en/notes'],
  ['en-contact', '/en/contact'],
  ['en-about', '/en/about'],
] as const

const WIDTHS = [
  ['mobile', { width: 375, height: 812 }],
  ['tablet', { width: 768, height: 1024 }],
  ['desktop', { width: 1440, height: 900 }],
] as const

const THEMES = ['light', 'dark'] as const

function watchConsole(page: Page) {
  const errors: string[] = []
  page.on('console', (m: ConsoleMessage) => {
    if (m.type() !== 'error') return
    // 404 хуудас өөрөө 404 статустай; түүний ачааллын мэдэгдлийг алгасна.
    if (/Failed to load resource: the server responded with a status of 404/.test(m.text())) return
    errors.push(m.text())
  })
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`))
  // Алдаатай хариуны хаягийг бас бичнэ (консолын мессежид хаяг гардаггүй). Хуудас өөрөө 404 бол алгасна.
  page.on('response', (r) => {
    if (r.status() >= 400 && r.request().resourceType() !== 'document')
      errors.push(`${r.status()} ${r.url().replace(/^https?:\/\/[^/]+/, '')}`)
  })
  page.on('requestfailed', (r) => errors.push(`failed ${r.url()} ${r.failure()?.errorText}`))
  return errors
}

for (const theme of THEMES) {
  for (const [wName, viewport] of WIDTHS) {
    test.describe(`${theme} · ${wName}`, () => {
      test.use({ viewport, colorScheme: theme, reducedMotion: 'reduce' })
      for (const [name, path] of PAGES) {
        test(`${name} ${path}`, async ({ page }) => {
          const errors = watchConsole(page)
          const res = await page.goto(path, { waitUntil: 'load' })
          expect(res?.status()).toBe(name === '404' ? 404 : 200)
          await page.evaluate(() => document.fonts.ready)
          // Lazy зургийг ачаалуулахын тулд доош гүйлгээд буцна.
          await page.evaluate(async () => {
            for (let y = 0; y < document.body.scrollHeight; y += 600) {
              window.scrollTo(0, y)
              await new Promise((r) => setTimeout(r, 30))
            }
            window.scrollTo(0, 0)
          })
          await page.waitForLoadState('networkidle')
          const overflow = await page.evaluate(() => {
            const vw = document.documentElement.clientWidth
            const wide = [...document.querySelectorAll<HTMLElement>('body *')]
              .filter((el) => {
                const r = el.getBoundingClientRect()
                return r.width > 0 && (r.right > vw + 1 || r.left < -1)
              })
              .filter((el) => !el.closest('[aria-hidden="true"], .sr-only, [hidden]'))
              .slice(0, 5)
              .map((el) => `${el.tagName.toLowerCase()}.${el.className}`.slice(0, 80))
            return { scroll: document.documentElement.scrollWidth - vw, wide }
          })
          await page.screenshot({
            path: `test-results/screens/${theme}/${wName}/${name}.jpg`,
            type: 'jpeg',
            quality: 70,
            fullPage: true,
            animations: 'disabled',
          })
          expect(
            overflow.scroll,
            `хэвтээ гүйлгээ: ${overflow.wide.join(', ')}`,
          ).toBeLessThanOrEqual(0)
          expect(errors, 'консолын алдаа').toEqual([])
        })
      }
    })
  }
}

test.describe('харилцаа', () => {
  test('утасны цэс нээгдэж, Escape-ээр хаагдана', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 })
    await page.goto('/')
    const button = page.locator('button[aria-controls="site-menu"]')
    await expect(button).toHaveAttribute('aria-expanded', 'false')
    await button.click()
    await expect(page.locator('#site-menu')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.locator('#site-menu')).toBeHidden()
    await expect(button).toBeFocused()
  })

  test('горимын товч бараан ↔ цайвар сольж, дахин ачаалахад хадгална', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' })
    await page.goto('/')
    const bg = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor)
    const light = await bg()
    await page.getByRole('button', { name: 'Бараан горим руу шилжих' }).click()
    await expect.poll(bg).not.toBe(light)
    await page.reload()
    await expect.poll(bg).not.toBe(light)
  })

  test('анхдагч горим нь төхөөрөмжийнх', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' })
    await page.goto('/')
    const dark = await page.evaluate(() => getComputedStyle(document.body).backgroundColor)
    await page.emulateMedia({ colorScheme: 'light' })
    await expect
      .poll(() => page.evaluate(() => getComputedStyle(document.body).backgroundColor))
      .not.toBe(dark)
  })

  test('Төслүүд: шүүлтүүр ба харагдац', async ({ page }) => {
    await page.goto('/work')
    const filters = page.getByRole('group', { name: 'Ангиллаар шүүх' })
    await expect(filters).toBeVisible()
    const buttons = filters.getByRole('button')
    expect(await buttons.count()).toBeGreaterThan(1)
    await buttons.nth(1).click()
    await expect(page).toHaveURL(/cat=/)
  })

  test('«хөдөлгөөн багасгах»: системийн тохиргоогоор анимэшн зогсоно', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    const names = await page.evaluate(() =>
      [...document.querySelectorAll('*')]
        .map((el) => getComputedStyle(el).animationName)
        .filter((n) => n && n !== 'none'),
    )
    expect(names).toEqual([])
  })

  test('«хөдөлгөөн багасгах»: footer-ийн сонголт хадгалагдана', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.goto('/')
    await page.getByLabel('Хөдөлгөөнийг багасгах').check()
    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduce')
    const names = await page.evaluate(() =>
      [...document.querySelectorAll('*')]
        .map((el) => getComputedStyle(el).animationName)
        .filter((n) => n && n !== 'none'),
    )
    expect(names).toEqual([])
  })
})

test.describe('JS-гүй', () => {
  test.use({ javaScriptEnabled: false })
  for (const path of ['/', '/work', '/work/nomada', '/contact', '/en']) {
    test(`${path}: агуулга харагдана`, async ({ page }) => {
      await page.goto(path)
      await expect(page.locator('h1').first()).toBeVisible()
      // Доош гүйлгэж scroll-оор гарч ирэх хэсгүүдийг идэвхжүүлнэ (JS-гүй тул хөтчийн гүйлгээгээр).
      const height = await page.evaluate(() => document.documentElement.scrollHeight)
      for (let y = 0; y < height; y += 400) await page.mouse.wheel(0, 400)
      await page.waitForTimeout(1200)
      const stillHidden = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>('main h1, main h2, main p, main a')]
          .filter((el) => el.getBoundingClientRect().width > 0)
          .filter((el) => {
            for (let n: HTMLElement | null = el; n; n = n.parentElement)
              if (Number(getComputedStyle(n).opacity) < 0.99) return true
            return false
          })
          .map((el) => el.textContent?.slice(0, 40)),
      )
      expect(stillHidden).toEqual([])
    })
  }
})

test.describe('хөдөлгөөн (5-р шат)', () => {
  test('нүүрний газрын зураг: төсөл бүр цэгтэй, ангиллын товч дээр очиход бусад цэг бүдгэрнэ', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')
    const pins = page.locator('[data-pin]')
    expect(await pins.count()).toBeGreaterThan(1)
    const chip = page.locator('figcaption a[data-hl]').first()
    const ci = await chip.getAttribute('data-hl')
    await chip.hover()
    const opacities = await pins.evaluateAll((els) =>
      els.map((el) => [el.getAttribute('data-ci'), Number(getComputedStyle(el).opacity)] as const),
    )
    for (const [c, o] of opacities) expect(o).toBe(c === ci ? 1 : 0.18)
  })

  test('гарчгийн тодруулсан үг ангиллын өнгөт зураастай, анимэшн дуусаад бүтэн харагдана', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.goto('/')
    const mark = page.locator('h1 em[data-hl]').first()
    await expect(mark).toBeVisible()
    await page.waitForTimeout(1600)
    const size = await mark.evaluate((el) => getComputedStyle(el).backgroundSize)
    expect(size.startsWith('100%')).toBe(true)
  })

  test('хөдөлгөөнт анимэшнүүд хязгаартай: 5 секундын дараа юу ч хөдлөхгүй', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.goto('/')
    await page.waitForTimeout(6500)
    const running = await page.evaluate(() =>
      document
        .getAnimations()
        .filter((a) => a.playState === 'running' && a.timeline instanceof DocumentTimeline)
        .map((a) => (a as CSSAnimation).animationName ?? 'anim'),
    )
    expect(running).toEqual([])
  })

  test('картаас кейс рүү шилжихэд алдаагүй (view transition)', async ({ page }) => {
    const errors = watchConsole(page)
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.goto('/work')
    await page.locator('a[href="/work/nomada"]').first().click()
    await expect(page).toHaveURL(/\/work\/nomada$/)
    await expect(page.locator('h1')).toBeVisible()
    await page.goBack()
    await expect(page).toHaveURL(/\/work$/)
    expect(errors).toEqual([])
  })
})

test.describe('утсан дээрх хариу хурд (INP)', () => {
  // Дунд зэргийн утас: CPU 4 дахин удаан. Товч дарахаас дэлгэц шинэчлэгдэх хүртэл ≤ 150 мс.
  test.use({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true })

  // Хуудас ачаалж, React hydrate хийж дуусахыг хүлээнэ (хэрэглэгч уншиж байгаад дарна).
  async function settled(page: Page) {
    await page.waitForLoadState('networkidle')
    await page.evaluate(
      () => new Promise((r) => requestIdleCallback(() => r(null), { timeout: 2000 })),
    )
  }
  async function slowCpu(page: Page) {
    const cdp = await page.context().newCDPSession(page)
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
  }
  async function observe(page: Page) {
    await page.evaluate(() => {
      const w = window as unknown as { __inp: number[] }
      w.__inp = []
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) w.__inp.push(e.duration)
      }).observe({
        type: 'event',
        durationThreshold: 16,
        buffered: true,
      } as PerformanceObserverInit)
    })
  }
  const worst = (page: Page) =>
    page.evaluate(async () => {
      await new Promise((r) => setTimeout(r, 300))
      return Math.max(0, ...(window as unknown as { __inp: number[] }).__inp)
    })

  test('цэс, горимын товч', async ({ page }) => {
    await page.goto('/')
    await slowCpu(page)
    await settled(page)
    await observe(page)
    await page.locator('button[aria-controls="site-menu"]').tap()
    await page.locator('button[aria-controls="site-menu"]').tap()
    await page.getByRole('button', { name: 'Бараан горим руу шилжих' }).tap()
    const ms = await worst(page)
    console.log(`INP (цэс, горим): ${Math.round(ms)} мс`)
    expect(ms).toBeLessThanOrEqual(150)
  })

  test('Төслүүдийн шүүлтүүр ба харагдац', async ({ page }) => {
    await page.goto('/work')
    await slowCpu(page)
    await settled(page)
    await observe(page)
    const filters = page.getByRole('group', { name: 'Ангиллаар шүүх' }).getByRole('button')
    await filters.nth(1).tap()
    await filters.nth(0).tap()
    const ms = await worst(page)
    console.log(`INP (шүүлтүүр): ${Math.round(ms)} мс`)
    expect(ms).toBeLessThanOrEqual(150)
  })
})

test.describe('хуудас шилжих', () => {
  test.use({ viewport: { width: 1440, height: 900 } })

  test('Speculation Rules-ийг Chrome алдаагүй хүлээн авч, хулгана зогсоход ажиллана', async ({
    page,
  }) => {
    const cdp = await page.context().newCDPSession(page)
    // Preload домэйны үйл явдлууд (Playwright-ийн protocol төрөлд бүгд ороогүй тул өөрсдөө тодорхойлов).
    type RuleSetEvent = { ruleSet: { errorType?: string; errorMessage?: string } }
    type StatusEvent = { key: { url: string }; status: string; prerenderStatus?: string }
    const events = cdp as unknown as {
      on(name: 'Preload.ruleSetUpdated', fn: (e: RuleSetEvent) => void): void
      on(name: 'Preload.prerenderStatusUpdated', fn: (e: StatusEvent) => void): void
    }
    const ruleErrors: string[] = []
    const statuses: string[] = []
    events.on('Preload.ruleSetUpdated', (e) => {
      if (e.ruleSet.errorType) ruleErrors.push(`${e.ruleSet.errorType}: ${e.ruleSet.errorMessage}`)
    })
    events.on('Preload.prerenderStatusUpdated', (e) =>
      statuses.push(`${e.key.url} ${e.status} ${e.prerenderStatus ?? ''}`),
    )
    await cdp.send('Preload.enable')
    await page.goto('/', { waitUntil: 'load' })
    expect(
      await page.evaluate(
        () =>
          HTMLScriptElement.supports?.('speculationrules') === true &&
          document.querySelectorAll('script[type="speculationrules"]').length === 1,
      ),
    ).toBe(true)
    await page.locator('header a[href="/work"]').first().hover()
    await page.waitForTimeout(1500)
    console.log(`prerender: ${statuses.join(' | ') || 'эхлээгүй'}`)
    expect(ruleErrors).toEqual([])
  })

  /**
   * Удаан сүлжээ: /work хариуг 3 с саатуулж, урьдчилан ачаалалтыг (Speculation Rules) хасаад
   * холбоосыг дарна. 700 мс-ийн дараа хуучин хуудас дээрх тэмдгийн төлөвийг буцаана.
   */
  async function slowClick(page: Page) {
    await page.route('**/work', async (route) => {
      await new Promise((r) => setTimeout(r, 3000))
      await route.continue()
    })
    return page.evaluate(
      () =>
        new Promise<{ loading: string | null; display: string; anim: string }>((resolve) => {
          document.querySelectorAll('script[type="speculationrules"]').forEach((s) => s.remove())
          const a = document.createElement('a')
          a.href = '/work'
          a.textContent = 'Төслүүд'
          document.body.append(a)
          a.click()
          setTimeout(() => {
            const el = document.querySelector('.nav-loader')!
            resolve({
              loading: document.documentElement.dataset.loading ?? null,
              display: getComputedStyle(el).display,
              anim: getComputedStyle(el.querySelector('.nav-loader-line')!).animationName,
            })
          }, 700)
        }),
    )
  }

  test('удаан шилжилтэд логотой тэмдэг гарч, шинэ хуудсанд алга болно', async ({ page }) => {
    const errors = watchConsole(page)
    await page.goto('/', { waitUntil: 'load' })
    await expect(page.locator('.nav-loader')).toBeHidden()
    const state = await slowClick(page)
    expect(state).toEqual({ loading: '', display: 'grid', anim: 'loader-draw' })
    await page.waitForURL('**/work')
    await expect(page.locator('h1')).toBeVisible()
    await expect(page.locator('.nav-loader')).toBeHidden()
    expect(errors).toEqual([])
  })

  test('хурдан шилжилтэд тэмдэг огт харагдахгүй (анивчихгүй)', async ({ page }) => {
    await page.request.get('/work') // сервер халсан байг
    await page.goto('/', { waitUntil: 'load' })
    // Шилжилт эхэлсэн мөчөөс хуучин хуудас дээр тэмдэг гарсан эсэхийг тэмдэглэнэ.
    await page.evaluate(() => {
      new MutationObserver(() => {
        if ('loading' in document.documentElement.dataset) sessionStorage.setItem('flash', '1')
      }).observe(document.documentElement, { attributes: true })
      const a = document.createElement('a')
      a.href = '/work'
      a.textContent = 'Төслүүд'
      document.body.append(a)
      a.click()
    })
    await page.waitForURL('**/work')
    await expect(page.locator('h1')).toBeVisible()
    expect(await page.evaluate(() => sessionStorage.getItem('flash'))).toBeNull()
  })

  test('«хөдөлгөөн багасгах» үед тэмдэг хөдөлгөөнгүй', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/', { waitUntil: 'load' })
    const state = await slowClick(page)
    expect(state).toEqual({ loading: '', display: 'grid', anim: 'none' })
  })
})

test.describe('сайт доторх хайлт', () => {
  test.use({ viewport: { width: 1440, height: 900 } })

  test('Ctrl+K: цонх нээгдэж, кирилл хайлт, ↓ Enter-ээр нээнэ, Esc хаана', async ({ page }) => {
    const errors: string[] = []
    page.on('console', (m: ConsoleMessage) => m.type() === 'error' && errors.push(m.text()))
    // Хуудас ачаалахад индекс татагдахгүй.
    let indexLoaded = false
    page.on('request', (r) => {
      if (r.url().includes('/search-index/')) indexLoaded = true
    })
    await page.goto('/', { waitUntil: 'load' })
    await page.locator('button[aria-keyshortcuts][data-ready]').waitFor({ state: 'attached' })
    expect(indexLoaded).toBe(false)
    await page.keyboard.press('Control+K')
    const dialog = page.getByRole('dialog', { name: 'Сайтаас хайх' })
    await expect(dialog).toBeVisible()
    const box = dialog.getByRole('combobox')
    await expect(box).toBeFocused()
    await box.fill('урхин')
    await expect(dialog.getByRole('option')).toHaveCount(1)
    await expect(dialog.getByRole('status')).toHaveText('1 илэрц')
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await page.getByRole('button', { name: 'Хайх' }).click()
    await expect(dialog).toBeVisible()
    await dialog.getByRole('combobox').fill('nomada')
    await page.keyboard.press('Enter')
    await page.waitForURL('**/work/nomada')
    expect(errors).toEqual([])
  })

  test('утас: цэсний «Хайх» мөрөөр нээгдэнэ, хэвтээ гүйлгээгүй', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 })
    await page.goto('/en', { waitUntil: 'load' })
    await page.locator('button[aria-keyshortcuts][data-ready]').waitFor({ state: 'attached' })
    await page.getByRole('button', { name: 'Open menu' }).click()
    await page.getByRole('button', { name: 'Search' }).click()
    const dialog = page.getByRole('dialog', { name: 'Search the site' })
    await expect(dialog).toBeVisible()
    await dialog.getByRole('combobox').fill('trap')
    // Англид нийтлээгүй төсөл индексэд байхгүй.
    await expect(dialog.getByRole('status')).toHaveText('No results.')
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)
    expect(overflow).toBe(false)
  })
})
