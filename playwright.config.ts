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
  // Test bình luận ghi dữ liệu vào kho chung của máy chủ test: chạy sau cùng, để ghim của nó không hiện lên màn mà test khác đang đo.
  // Chạy riêng: pnpm exec playwright test --project=comments --no-deps
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] }, testIgnore: 'comments.spec.ts' },
    { name: 'comments', use: { ...devices['Desktop Chrome'] }, testMatch: 'comments.spec.ts', dependencies: ['chromium'] },
  ],
  webServer: {
    command: `pnpm build && pnpm start -p ${PORT}`,
    url: `http://localhost:${PORT}/case/a1`,
    reuseExistingServer: !process.env.CI,
    timeout: 240_000,
    // Bình luận: Postgres trong bộ nhớ, mã nội bộ chỉ dùng cho test.
    env: { SITE_USER: 'mga', SITE_PASSWORD: '', COMMENTS_STORE: 'memory', COMMENTS_INTERNAL_CODE: 'test-only-code' },
  },
})
