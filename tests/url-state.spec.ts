import { test, expect } from '@playwright/test'
import content from '../src/data/legacy-content.json'

test('bấm thanh công cụ thì link đổi theo, mở link thì đúng trạng thái', async ({ page }) => {
  await page.goto('/case/a8')
  await page.getByTestId('lang-en').click()
  await expect(page).toHaveURL(/lang=en/)
  await page.getByTestId('dev-android').click()
  await expect(page).toHaveURL(/dev=android/)
  await page.getByTestId('or-land').click()
  await expect(page).toHaveURL(/or=land/)
  await page.getByTestId('notes-toggle').click()
  await expect(page).toHaveURL(/notes=1/)
  await expect(page.getByTestId('notes')).toBeVisible()

  await page.goto('/case/a8?lang=en&dev=android&or=land')
  const d = page.getByTestId('device')
  await expect(d).toHaveAttribute('data-dev', 'android')
  await expect(d).toHaveAttribute('data-or', 'land')
  await expect(page.getByTestId('phone')).toHaveAttribute('lang', 'en')
  await expect(page.getByTestId('lang-en')).toHaveAttribute('aria-pressed', 'true')
})

test('chuyển case giữ nguyên trạng thái', async ({ page }) => {
  await page.goto('/case/a8?lang=en&dev=android')
  await page.getByTestId('case-list').getByRole('link', { name: /^A9/ }).click()
  await expect(page).toHaveURL(/\/case\/a9\?lang=en&dev=android$/)
})

test('case chỉ có chiều dọc: nút 横 tắt, or=land bị bỏ qua', async ({ page }) => {
  await page.goto('/case/a1?or=land')
  await expect(page.getByTestId('or-land')).toBeDisabled()
  await expect(page.getByTestId('device')).toHaveAttribute('data-or', 'port')
})

test('phase 2: a1 đổi thành p12, case P tự sang phase 2, quay lại phase 1 về a1', async ({ page }) => {
  await page.goto('/case/a1?phase=2')
  await expect(page).toHaveURL(/\/case\/p12\?phase=2$/)
  await page.goto('/case/p24')
  await expect(page).toHaveURL(/\/case\/p24\?phase=2$/)
  await page.goto('/case/p12?phase=2')
  await page.getByTestId('phase-trigger').click()
  await page.getByTestId('phase-1').click()
  await expect(page).toHaveURL(/\/case\/a1$/)
})

test('phase 1 và phase 2 cộng lại đủ 81 trang', async ({ page }) => {
  const seen = new Set<string>()
  for (const ph of [1, 2]) {
    await page.goto(`/case/f1${ph === 2 ? '?phase=2' : ''}`)
    await page.locator('[data-testid=case-list]:visible a').first().waitFor()
    const hrefs = await page.locator('[data-testid=case-list]:visible').getByRole('link').evaluateAll((a) => a.map((x) => x.getAttribute('href')!))
    hrefs.forEach((h) => seen.add(h.split('?')[0].replace('/case/', '')))
  }
  expect([...seen].sort()).toEqual(Object.keys(content.cases).sort())
})

test('tìm case theo mã spec', async ({ page }) => {
  await page.goto('/case/a1')
  await page.getByRole('searchbox').fill('FR-09')
  const links = page.getByTestId('case-list').getByRole('link')
  await expect(links.first()).toBeVisible()
  const n = await links.count()
  expect(n).toBeGreaterThan(0)
  expect(n).toBeLessThan(20)
})
