import { defineConfig } from '@playwright/test'

/**
 * Одоохондоо зөвхөн HTTP түвшний шалгалт (хөтөч шаардахгүй): аюулгүйн толгой, хаалттай замууд.
 * Хуудсуудыг хийх 4-р шатанд хөтчийн тест, Lighthouse CI нэмнэ.
 */
const port = Number(process.env.E2E_PORT || 3100)

export default defineConfig({
  testDir: './tests/e2e',
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: `http://localhost:${port}` },
  webServer: {
    command: `pnpm start -p ${port}`,
    url: `http://localhost:${port}`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
})
