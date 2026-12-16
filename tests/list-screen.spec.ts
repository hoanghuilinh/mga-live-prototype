// Màn danh sách live (A1, D1, D22, D23, E8, P12): số đo theo v2.29 và các luồng bấm.
import { test, expect } from '@playwright/test'
import { hit44, near, openCase, rel } from './helpers'

const open = openCase
for (const dev of ['ios', 'android'] as const) {
  test(`A1 khớp số đo v2.29 (${dev})`, async ({ page }) => {
    await open(page, `a1?dev=${dev}&zoom=real`)
    near(await rel(page, 'header'), [0, 57.25, 393, 62.75], 'thanh tiêu đề')
    near(await rel(page, 'header button >> nth=0'), [4, 66.2, 44, 44], 'nút X')
    near(await rel(page, 'header button >> nth=1'), [345, 66.2, 44, 44], 'nút làm mới')
    near(await rel(page, '[data-testid=live-card]'), [16, 136.4, 361, 337.1], 'thẻ 1')
    near(await rel(page, '[data-testid=live-card] [data-slot=card-title]'), [32, 355.5, 329, 16], 'tiêu đề thẻ')
    const btns = page.locator('[data-testid=phone]:visible [data-testid=live-card] button')
    await expect(btns).toHaveCount(2)
    for (const i of [0, 1]) expect((await btns.nth(i).boundingBox())!.height).toBe(44)
  })
}

test('fan (D1) chỉ có nút 入場する', async ({ page }) => {
  const ph = await open(page, 'd1?zoom=real')
  await expect(ph.locator('[data-testid=live-card] button')).toHaveCount(1)
  await expect(ph.getByRole('button', { name: '入場する' })).toBeVisible()
})

test('P12 hiện avatar người phát và chip 配信予定', async ({ page }) => {
  const ph = await open(page, 'p12?phase=2&zoom=real')
  await expect(ph.getByTestId('hosts-on')).toContainText('3人が出演中')
  await expect(ph.getByText('配信予定')).toBeVisible()
  const a1 = await open(page, 'a1?zoom=real')
  await expect(a1.getByTestId('hosts-on')).toHaveCount(0)
})

test('nút X hiện toast rồi tự ẩn sau 2,8 giây', async ({ page }) => {
  await page.clock.install()
  const ph = await open(page, 'a1?zoom=real')
  await ph.getByRole('button', { name: '閉じる' }).click()
  await expect(ph.getByTestId('toast')).toHaveText('MGAアプリのホームに戻ります')
  near(await rel(page, '[data-testid=toast]'), [16, 62.75], 'toast')
  await page.clock.runFor(2900)
  await expect(ph.getByTestId('toast')).toHaveCount(0)
})

test('D22 tải 1,6 giây rồi hiện danh sách; nút làm mới mờ khi đang tải', async ({ page }) => {
  await page.clock.install()
  const ph = await open(page, 'd22?zoom=real')
  await expect(ph.getByRole('status', { name: '読み込み中' })).toBeVisible()
  await expect(ph.getByRole('button', { name: '更新する' })).toBeDisabled()
  await page.clock.runFor(1700)
  await expect(ph.getByTestId('live-card')).toBeVisible()
  await ph.getByRole('button', { name: '更新する' }).click()
  await expect(ph.getByRole('status', { name: '読み込み中' })).toBeVisible()
  await page.clock.runFor(1700)
  await expect(ph.getByTestId('live-card')).toBeVisible()
})

test('D23 tải lại vẫn trống', async ({ page }) => {
  await page.clock.install()
  const ph = await open(page, 'd23?zoom=real')
  near(await rel(page, '[data-testid=list-empty]'), [16, 200.4], 'khối trống')
  await ph.getByTestId('list-empty').getByRole('button', { name: '更新する' }).click()
  await page.clock.runFor(1700)
  await expect(ph.getByText('現在ライブはありません')).toBeVisible()
})

test('E8 mất mạng: thanh trạng thái WifiOff, 再読み込み có mạng lại', async ({ page }) => {
  await page.clock.install()
  const ph = await open(page, 'e8?zoom=real&lang=en')
  await expect(ph.locator('[data-testid=status-bar] [data-net=off]')).toHaveCount(1)
  await expect(ph.getByText('You’re offline')).toBeVisible()
  await ph.getByRole('button', { name: 'Try again' }).click()
  await expect(ph.locator('[data-testid=status-bar] [data-net=ok]')).toHaveCount(1)
  await page.clock.runFor(1700)
  await expect(ph.getByTestId('live-card')).toBeVisible()
})

test('mọi nút trên màn danh sách giữ trọn vùng bấm 44 pt (bấm thử 4 góc)', async ({ page }) => {
  for (const id of ['a1', 'd1', 'd23', 'e8']) {
    await open(page, `${id}?zoom=real`)
    const bad = await hit44(page)
    expect(bad, id).toEqual([])
  }
})
