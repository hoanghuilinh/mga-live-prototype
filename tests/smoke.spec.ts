import { test, expect } from '@playwright/test'

test('trang chủ chuyển tới /case/a1 và không lỗi console', async ({ page }) => {
  const errors: string[] = []
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/')
  await expect(page).toHaveURL(/\/case\/a1$/)
  await expect(page.getByTestId('case-title')).toContainText('A1')
  expect(errors).toEqual([])
})

test('đủ 81 trang trong danh sách', async ({ page }) => {
  await page.goto('/case/a1')
  await expect(page.getByRole('navigation', { name: 'Case' }).getByRole('link')).toHaveCount(81)
})

test('chế độ 日本語 không có chữ tiếng Việt', async ({ page }) => {
  await page.goto('/case/a1')
  const text = await page.locator('body').innerText()
  const vi = text.match(/[ăâđêôơưĂÂĐÊÔƠƯàảãáạằẳẵắặầẩẫấậèẻẽéẹềểễếệìỉĩíịòỏõóọồổỗốộờởỡớợùủũúụừửữứựỳỷỹýỵ]/g)
  expect(vi).toBeNull()
})

test('header chặn Google', async ({ request }) => {
  const res = await request.get('/case/a1')
  expect(res.headers()['x-robots-tag']).toBe('noindex, nofollow')
})
