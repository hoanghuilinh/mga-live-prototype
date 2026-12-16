// Đợt 7b: trang tài liệu F1 đến F4 (docHTML, logHTML, mapHTML, pairHTML của v2.29) và /embed.
import { test, expect } from '@playwright/test'
import { CHANGELOG } from '../src/data/changelog'

test.use({ viewport: { width: 1600, height: 1000 } })

test('F1 quyết định: 20 dòng, nút case mở đúng case', async ({ page }) => {
  await page.goto('/case/f1')
  const doc = page.getByTestId('doc')
  await expect(doc.getByRole('heading', { level: 2 })).toHaveText('決定事項')
  await expect(doc.locator('tbody tr')).toHaveCount(20)
  await doc.locator('a[data-case=a16]').first().click()
  await expect(page).toHaveURL(/\/case\/a16/)
})

test('F2 nhật ký: đọc từ changelog.ts, mới nhất ở trên, chế độ English hiện tiếng Việt', async ({ page }) => {
  await page.goto('/case/f2?lang=en')
  const doc = page.getByTestId('doc')
  await expect(doc.getByRole('heading', { level: 2 })).toHaveText('Nhật ký thay đổi')
  await expect(doc.locator('tbody tr')).toHaveCount(CHANGELOG.length)
  await expect(doc.locator('tbody tr').first()).toContainText(CHANGELOG[0][0])
  await expect(doc.locator('tbody tr').last()).toContainText('v1.0')
})

test('F3 bản đồ luồng: 3 vai trò, bấm ô mở case', async ({ page }) => {
  await page.goto('/case/f3')
  await expect(page.getByTestId('flow-role')).toHaveCount(3)
  await expect(page.getByTestId('flow-step')).toHaveCount(14)
  await page.locator('[data-testid=doc] a[data-case=d13]').click()
  await expect(page).toHaveURL(/\/case\/d13/)
})

test('F4 hai máy: 6 cặp, đổi cặp đổi 2 iframe, máy trong iframe chạy', async ({ page }) => {
  await page.goto('/case/f4?dev=android')
  await expect(page.getByTestId('pair-opt')).toHaveCount(6)
  const frames = page.getByTestId('pair-frame')
  await expect(frames).toHaveCount(2)
  await expect(frames.first()).toHaveAttribute('src', '/embed/c2?lang=ja&dev=android')
  await page.getByTestId('pair-opt').nth(3).click()
  await expect(frames.first()).toHaveAttribute('src', /\/embed\/a8\?/)
  await expect(frames.last()).toHaveAttribute('src', /\/embed\/d2\?/)
  const fan = page.frameLocator('[data-testid=pair-frame] >> nth=1')
  await expect(fan.getByTestId('screen-fanWatch')).toBeVisible()
})

test('/embed: chỉ điện thoại, vừa khung', async ({ page }) => {
  await page.setViewportSize({ width: 500, height: 960 })
  await page.goto('/embed/a8?lang=en')
  await expect(page.getByTestId('sidebar')).toHaveCount(0)
  await expect(page.getByTestId('screen-live')).toBeVisible()
  const box = await page.getByTestId('phwrap').boundingBox()
  expect(box!.height).toBeLessThanOrEqual(960)
})
