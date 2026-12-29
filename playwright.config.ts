import { defineConfig, devices } from '@playwright/test'

/**
 * Хоёр төсөл:
 *  - http:    HTTP түвшний шалгалт (хөтөч шаардахгүй): аюулгүйн толгой, хаалттай замууд, JS хэмжээ.
 *  - browser: жинхэнэ Chrome дээр (CI-ийн runner-т суусан Chrome, `channel: 'chrome'`, татахгүй):
 *             3 өргөн × 2 хэл × 2 горим, дэлгэцийн зураг, хэвтээ гүйлгээ, консолын алдаа,
 *             JS-гүй үед агуулга, «хөдөлгөөн багасгах».
 * `pnpm test:e2e` нь http-г, `pnpm test:browser` нь browser-ийг ажиллуулна.
 */
const port = Number(process.env.E2E_PORT || 3100)

export default defineConfig({
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
  use: { baseURL: `http://localhost:${port}` },
  projects: [
    { name: 'http', testDir: './tests/e2e' },
    {
      name: 'browser',
      testDir: './tests/browser',
      timeout: 60_000,
      use: { ...devices['Desktop Chrome'], channel: 'chrome' },
    },
  ],
  webServer: {
    command: `pnpm start -p ${port}`,
    url: `http://localhost:${port}`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
})
