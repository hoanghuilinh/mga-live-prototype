import { defineConfig, devices } from '@playwright/test'

const PORT = 3100

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'off',
    contextOptions: { reducedMotion: 'reduce' },
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: `pnpm build && pnpm start -p ${PORT}`,
    url: `http://localhost:${PORT}/case/a1`,
    reuseExistingServer: !process.env.CI,
    timeout: 240_000,
    // Bình luận: Postgres trong bộ nhớ, mã nội bộ chỉ dùng cho test.
    env: { SITE_USER: 'mga', SITE_PASSWORD: '', COMMENTS_STORE: 'memory', COMMENTS_INTERNAL_CODE: 'test-only-code' },
  },
})
