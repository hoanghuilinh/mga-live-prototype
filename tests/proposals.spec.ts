// Đợt 7a: đề xuất phase 2 (P1 đến P10, P19). Số đo lấy từ v2.29 (ảnh so ở scratchpad ref13/new13).
import { test, expect } from '@playwright/test'
import { hit44, near, openCase as open, rel } from './helpers'

test.use({ viewport: { width: 1600, height: 1000 } })

test('P1 slow mode: công tắc trong menu bình luận đổi trạng thái, không toast', async ({ page }) => {
  const ph = await open(page, 'p1?zoom=real')
  const sw = ph.getByTestId('cm-slow')
  await expect(sw).toHaveAttribute('aria-checked', 'false')
  expect(await hit44(page)).toEqual([])
  await sw.click()
  await expect(sw).toHaveAttribute('aria-checked', 'true')
  await expect(ph.getByTestId('toast')).toHaveCount(0)
})

test('P1 tiếng Anh, Android: công tắc sát lề phải', async ({ page }) => {
  const ph = await open(page, 'p1?lang=en&dev=android&zoom=real')
  await expect(ph.getByTestId('cm-slow')).toBeVisible()
  const r = await rel(page, '[data-testid=cm-slow]')
  expect(r[0]).toBeCloseTo(0, 0)
  expect(r[2]).toBeCloseTo(393, 0)
  expect(await hit44(page)).toEqual([])
})

test('P2 fan ở slow mode: gửi xong nút gửi đếm 5 giây, hết đếm gửi lại được', async ({ page }) => {
  await page.clock.install()
  const ph = await open(page, 'p2?zoom=real')
  const input = ph.getByTestId('comment-input')
  await expect(input).toHaveAttribute('placeholder', 'スローモード中（5秒に1回）')
  await input.fill('こんにちは')
  await ph.getByTestId('send').click()
  await expect(ph.getByTestId('comment').filter({ hasText: 'こんにちは' })).toBeVisible()
  await input.fill('もう一回')
  const send = ph.getByTestId('send')
  await page.clock.runFor(1000)
  await expect(send).toBeDisabled()
  await expect(send).toHaveText(/^[1-5]$/)
  await page.clock.runFor(5000)
  await expect(send).toBeEnabled()
  await send.click()
  await expect(ph.getByTestId('comment').filter({ hasText: 'もう一回' })).toBeVisible()
})

for (const [id, item, q, done] of [
  ['p3', 'cm-kick', 'このライブから退出させますか', '退出させました'],
  ['p5', 'cm-block', 'ブロックしますか', 'ブロックしました'],
] as const) {
  test(`${id.toUpperCase()}: menu bình luận, hộp thoại xác nhận, toast, bình luận của người đó ẩn`, async ({ page }) => {
    const ph = await open(page, `${id}?zoom=real`)
    expect(await hit44(page)).toEqual([])
    const name = (await ph.getByTestId('cm-head').innerText()).split('\n').map((x) => x.trim()).filter(Boolean)[0]
    await ph.getByTestId(item).click()
    const dlg = ph.getByRole('alertdialog')
    await expect(dlg).toContainText(q)
    await expect(dlg).toContainText(name)
    expect(await hit44(page)).toEqual([])
    await dlg.getByRole('button').last().click()
    await expect(ph.getByTestId('toast')).toContainText(done)
    await expect(ph.getByTestId('comment').filter({ hasText: name })).toHaveCount(0)
  })
}

test('P4 fan bị đưa ra: sau 2,5 giây hộp thoại, OK về danh sách', async ({ page }) => {
  await page.clock.install()
  const ph = await open(page, 'p4?zoom=real')
  await expect(ph.getByRole('alertdialog')).toHaveCount(0)
  await page.clock.runFor(2600)
  const dlg = ph.getByRole('alertdialog')
  await expect(dlg).toContainText('このライブを視聴できなくなりました')
  expect(await hit44(page)).toEqual([])
  await dlg.getByRole('button', { name: 'OK' }).click()
  await expect(ph.getByTestId('screen-list')).toBeVisible()
})

test('P6 fan báo cáo: bấm bình luận mở menu 通報, báo xong có toast', async ({ page }) => {
  const ph = await open(page, 'p6?zoom=real')
  await expect(ph.getByTestId('fm-report')).toBeVisible()
  expect(await hit44(page)).toEqual([])
  await ph.getByTestId('fm-report').click()
  await expect(ph.getByTestId('toast')).toContainText('通報しました')
  await ph.getByTestId('comment').last().click()
  await expect(ph.getByTestId('fm-report')).toBeVisible()
})

test('P7 tab リクエスト: công tắc nhận yêu cầu, 見送る bỏ dòng, 招待 gửi lời mời; badge trên nút 参加者', async ({ page }) => {
  const ph = await open(page, 'p7?zoom=real')
  await expect(ph.getByTestId('tab-req')).toContainText('リクエスト')
  await expect(ph.getByTestId('req-row')).toHaveCount(3)
  await expect(ph.getByTestId('req-toggle')).toHaveAttribute('aria-checked', 'true')
  expect((await rel(page, '[data-testid=req-toggle]'))[3]).toBeGreaterThanOrEqual(44)
  expect(await hit44(page)).toEqual([])
  await ph.getByTestId('reject').first().click()
  await expect(ph.getByTestId('req-row')).toHaveCount(2)
  await ph.getByTestId('req-invite').first().click()
  await expect(ph.getByTestId('toast')).toContainText('招待しました')
  await expect(ph.getByTestId('req-row')).toHaveCount(1)
  await ph.getByTestId('req-toggle').click()
  await expect(ph.getByTestId('req-toggle')).toHaveAttribute('aria-checked', 'false')
  await expect(ph.getByTestId('parts-body')).toContainText('リクエストの受付はオフです')
  await ph.getByTestId('scrim').click({ position: { x: 196, y: 60 } })
  await expect(ph.getByTestId('req-badge')).toHaveCount(0)
})

test('P7 badge số yêu cầu trên nút 参加者 khi sheet đóng', async ({ page }) => {
  const ph = await open(page, 'p7?zoom=real')
  await ph.getByTestId('scrim').click({ position: { x: 196, y: 60 } })
  await expect(ph.getByTestId('req-badge')).toHaveText('3')
})

test('P8 fan xin lên sân khấu: nút dưới bình luận, đang chờ có xoay, 4 giây sau được mời', async ({ page }) => {
  await page.clock.install()
  const ph = await open(page, 'p8?zoom=real')
  near(await rel(page, '[data-testid=req-btn]'), [16, 720.7, 361, 44], 'nút リクエスト')
  await expect(ph.getByTestId('req-btn')).toContainText('リクエスト中')
  expect(await hit44(page)).toEqual([])
  await page.clock.runFor(4200)
  await expect(ph.getByTestId('fan-invite')).toBeVisible()
})

test('P8 ngang: nút ở cột bình luận', async ({ page }) => {
  await open(page, 'p8?or=land&zoom=real')
  near(await rel(page, '[data-testid=req-btn]'), [581.8, 272.6, 251.1, 44], 'nút リクエスト')
  expect(await hit44(page)).toEqual([])
})

test('P9 nghệ sĩ đóng nhận yêu cầu: toast, nút biến mất', async ({ page }) => {
  await page.clock.install()
  const ph = await open(page, 'p9?zoom=real')
  await expect(ph.getByTestId('req-btn')).toBeVisible()
  await page.clock.runFor(3200)
  await expect(ph.getByTestId('toast')).toContainText('リクエストの受付を終了しました')
  await expect(ph.getByTestId('req-btn')).toHaveCount(0)
})

test('P10 sân khấu đầy: nút mờ ステージが満員です', async ({ page }) => {
  const ph = await open(page, 'p10?zoom=real')
  await expect(ph.getByTestId('req-btn')).toBeDisabled()
  await expect(ph.getByTestId('req-btn')).toHaveText('ステージが満員です')
  expect(await hit44(page)).toEqual([])
})

test('P10 ngang: lưới nhỏ không lấn cột bình luận', async ({ page }) => {
  const ph = await open(page, 'p10?or=land&zoom=real')
  const panel = await rel(page, '[data-testid=lpanel]')
  const tiles = await ph.locator('[data-tile]').evaluateAll((els) => els.map((e) => e.getBoundingClientRect().right))
  const ph0 = await ph.boundingBox()
  for (const r of tiles) expect(r - ph0!.x).toBeLessThanOrEqual(panel[0] - 1.9)
})

test('P19 bình luận có từ không phù hợp: báo lỗi trên ô nhập, một viền đỏ', async ({ page }) => {
  const ph = await open(page, 'p19?zoom=real')
  await expect(ph.getByTestId('comment-error')).toContainText('不適切な表現')
  await expect(ph.getByTestId('comment-input')).toHaveValue('バカじゃないの')
  expect(await hit44(page)).toEqual([])
})
