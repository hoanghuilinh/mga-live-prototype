import { test, expect } from '@playwright/test'

test('trang chủ chuyển tới /case/a1', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveURL(/\/case\/a1$/)
  await expect(page.getByTestId('device')).toBeVisible()
})

test('header chặn Google', async ({ request }) => {
  const res = await request.get('/case/a1')
  expect(res.headers()['x-robots-tag']).toBe('noindex, nofollow')
})
