// v3.01: nút Chụp màn hình / スクリーンショット (shotTake của v2.29).
import { test, expect } from '@playwright/test'

test.use({ viewport: { width: 1600, height: 1000 }, permissions: ['clipboard-read', 'clipboard-write'] })

test('chụp màn a8: ảnh 1179 × 2556 (iPhone), tự sao chép, tải về đúng tên tệp', async ({ page }) => {
  await page.goto('/case/a8')
  await page.locator('[data-testid=phone]:visible').waitFor()
  await page.getByTestId('shot-btn').click()
  const pop = page.getByTestId('shot-pop')
  await expect(pop.getByTestId('shot-size')).toHaveText('1179 × 2556', { timeout: 20000 })
  await expect(pop.getByTestId('shot-name')).toHaveText(/^MGA-Live_A8_JA_iPhone_v\d\.\d\d_\d{6}\.png$/)
  await expect(pop.getByTestId('shot-copy')).toContainText('コピーしました')
  const dl = page.waitForEvent('download')
  await pop.getByTestId('shot-dl').click()
  expect((await dl).suggestedFilename()).toMatch(/^MGA-Live_A8_JA_iPhone_/)
  await expect(pop.getByTestId('shot-dl')).toContainText('保存しました')
})

test('Android ngang, tiếng Anh: 2400 × 1080; phím S chụp lại; trang tài liệu tắt nút', async ({ page }) => {
  await page.goto('/case/a8?lang=en&dev=android&or=land')
  await page.locator('[data-testid=phone]:visible').waitFor()
  await page.keyboard.press('s')
  const pop = page.getByTestId('shot-pop')
  await expect(pop.getByTestId('shot-size')).toHaveText('2400 × 1080', { timeout: 20000 })
  await expect(pop.getByTestId('shot-name')).toHaveText(/^MGA-Live_A8_EN_Android_ngang_/)
  await expect(pop).toContainText('Phím tắt S')
  await page.goto('/case/f1')
  await expect(page.getByTestId('shot-btn')).toBeDisabled()
})
