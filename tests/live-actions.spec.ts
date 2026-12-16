// Thao tác trên màn live của nghệ sĩ (Đợt 3b): kết thúc phát (A12, P15), video chờ (A6), phóng to ô và quản lý khách,
// menu bình luận (ghim, ẩn có hoàn tác, mời), bàn phím mô phỏng và gửi bình luận. Số đo theo v2.29.
import { test, expect } from '@playwright/test'
import { hit44, near, openCase as open, rel } from './helpers'

test('A12 hỏi xác nhận rồi về danh sách (phase 1); P15 sang màn tổng kết (phase 2)', async ({ page }) => {
  const ph = await open(page, 'a12?zoom=real')
  const dlg = ph.getByRole('alertdialog')
  await expect(dlg).toContainText('配信を終了します。')
  await expect(dlg).toContainText('ほかのアーティストの配信は続きます。')
  near(await rel(page, '[role=alertdialog]'), [36.5, 344, 320, 164], 'hộp thoại')
  await dlg.getByRole('button', { name: 'キャンセル' }).click()
  await expect(dlg).toHaveCount(0)
  await ph.getByTestId('end').click()
  await dlg.getByRole('button', { name: '配信を終了' }).click()
  await expect(ph.getByTestId('screen-list')).toBeVisible()

  await page.clock.install()
  await open(page, 'p15?phase=2&zoom=real')
  await ph.getByRole('alertdialog').getByRole('button', { name: '配信を終了' }).click()
  await expect(ph.getByTestId('screen-summary')).toBeVisible()
  const rows = ph.getByTestId('summary-row')
  await expect(rows).toHaveCount(4)
  await expect(rows.nth(0)).toContainText('配信時間18:42')
  await expect(rows.nth(1)).toContainText('最大同時視聴3,482')
  await expect(rows.nth(3)).toContainText('ステージ参加したファン6人')
  // Thời lượng đứng yên sau khi kết thúc.
  await page.clock.runFor(3000)
  await expect(rows.nth(0)).toContainText('18:42')
  near(await rel(page, '[data-testid=summary-row]'), [16, 278.5, 361, 58], 'dòng đầu (lề 16)')
  near(await rel(page, '[data-testid=screen-summary] button'), [16, 772.5, 361, 44], 'nút ライブ一覧へ')
  await ph.getByRole('button', { name: 'ライブ一覧へ' }).click()
  await expect(ph.getByTestId('screen-list')).toBeVisible()
})

test('A6 video chờ: chip thời gian, camera/mic báo toast, đếm ngược 3 giây rồi sang camera', async ({ page }) => {
  await page.clock.install()
  const ph = await open(page, 'a6?zoom=real')
  // Đồng hồ giả vẫn chạy trong lúc trang tải: chấp nhận lệch 1 đến 2 giây quanh 02:14.
  await expect(ph.getByTestId('cover-chip')).toHaveText(/^ふた絵映像を配信中 02:1[3-6]$/)
  await expect(ph.getByTestId('comments')).toHaveCount(0)
  await expect(ph.locator('[data-tile=a_haru]')).toHaveAttribute('data-kind', 'cover')
  near(await rel(page, '[data-tile=a_haru]'), [107.8, 368.4, 177.4, 177.4], 'ô video chờ')
  near(await rel(page, '[data-testid=to-camera]'), [16, 753.8, 361, 44], 'nút 配信を開始する')

  await ph.getByRole('button', { name: 'カメラ', exact: true }).click()
  await expect(ph.getByTestId('toast')).toHaveText('カメラOFFは、カメラに切り替えたときに反映されます')

  await ph.getByTestId('to-camera').click()
  const cd = ph.getByTestId('countdown')
  await expect(cd).toContainText('3')
  await page.clock.runFor(1000)
  await expect(cd).toContainText('2')
  await page.clock.runFor(2000)
  await expect(cd).toHaveCount(0)
  await expect(ph.locator('[data-tile=a_haru]')).toHaveAttribute('data-kind', 'nick')
  await expect(ph.getByTestId('stage-chip')).toHaveText('3/12')
  await expect(ph.getByTestId('comments')).toBeVisible()
})

test('A6 đếm ngược có thể huỷ', async ({ page }) => {
  await page.clock.install()
  const ph = await open(page, 'a6?zoom=real')
  await ph.getByTestId('to-camera').click()
  await ph.getByTestId('countdown').getByRole('button', { name: 'キャンセル' }).click()
  await page.clock.runFor(4000)
  await expect(ph.getByTestId('cover-chip')).toBeVisible()
})

test('A9 bấm ô: phóng to, dải ô nhỏ 65.5 pt; ô khách có nút quản lý (tắt mic, mời rời)', async ({ page }) => {
  const ph = await open(page, 'a9?zoom=real')
  await ph.locator('[data-tile=a_ren]').click()
  near(await rel(page, '[data-tile=a_ren]'), [38.2, 161, 316.6, 316.6], 'ô phóng to')
  near(await rel(page, '[data-testid=strip]'), [16, 488.5, 361, 71], 'dải ô nhỏ')
  near(await rel(page, '[data-tile=sa_ren]'), [15.6, 488.5, 65.5, 65.5], 'ô nhỏ đầu (cuộn bám ô, như v2.29)')
  await expect(ph.locator('[data-tile=sa_ren]')).toHaveAttribute('aria-selected', 'true')
  await expect(ph.getByTestId('tile-more')).toHaveCount(0)

  await ph.locator('[data-tile=sg_yuki]').click()
  await ph.getByTestId('tile-more').click()
  const menu = ph.getByTestId('tile-menu')
  await menu.getByRole('button', { name: 'マイクをオフにする' }).click()
  await expect(menu).toHaveCount(0)
  await expect(ph.locator('[data-tile=g_yuki]')).toHaveAttribute('aria-label', /マイクOFF/)
  await ph.getByTestId('tile-more').click()
  await expect(menu.getByRole('button', { name: 'マイクをオフにする' })).toBeDisabled()
  await menu.getByRole('button', { name: 'ステージから退出させる' }).click()
  await expect(ph.locator('[data-tile=g_yuki]')).toHaveCount(0)
  await expect(ph.getByTestId('strip')).toHaveCount(0)
  await expect(ph.getByTestId('stage-chip')).toHaveText('6/12')
})

test('menu bình luận: fan thì mời và ẩn (hoàn tác trong toast); bình luận ghim của mình thì bỏ ghim', async ({ page }) => {
  await page.clock.install()
  const ph = await open(page, 'a8?zoom=real')
  const last = ph.getByTestId('comment').last()
  const id = await last.getAttribute('data-cid')
  await last.click()
  const menu = ph.getByTestId('cmenu')
  near(await rel(page, '[data-testid=cm-head]'), [0, 637, 393, 76], 'đầu menu')
  await expect(menu.getByRole('button')).toHaveText(['', 'ステージに招待する', 'コメントを非表示'])
  await menu.getByRole('button', { name: 'コメントを非表示' }).click()
  await expect(ph.locator(`[data-cid="${id}"]`)).toHaveCount(0)
  const toast = ph.getByTestId('toast')
  await expect(toast).toContainText('コメントを非表示にしました投稿者には見えたままです')
  await toast.getByRole('button', { name: '元に戻す' }).click()
  await expect(ph.locator(`[data-cid="${id}"]`)).toHaveCount(1)
  await expect(toast).toHaveCount(0)

  await ph.getByTestId('pinbox').click()
  await expect(menu.getByRole('button', { name: 'ピン留めを外す' })).toBeVisible()
  await expect(menu.getByRole('button', { name: 'コメントを非表示' })).toHaveCount(0)
  await menu.getByRole('button', { name: 'ピン留めを外す' }).click()
  await expect(ph.getByTestId('pinbox')).toHaveCount(0)

  // Mời fan từ bình luận: toast đã gửi, khoảng 3,2 giây sau fan lên sân khấu.
  const fan = ph.getByTestId('comment').last()
  const name = (await fan.locator('b').textContent())!
  await fan.click()
  await menu.getByRole('button', { name: 'ステージに招待する' }).click()
  await expect(ph.getByTestId('toast')).toHaveText(`${name} さんを招待しました`)
  await page.clock.runFor(3300)
  await expect(ph.locator(`[data-tile=g_${name.toLowerCase()}]`)).toHaveCount(1)
  await expect(ph.getByTestId('sys-row').last()).toHaveText('ゲストがステージに参加しました')
})

for (const dev of ['ios', 'android'] as const) {
  test(`bàn phím mô phỏng: ô nhập dời lên, gõ, ghim khi gửi, đóng khi bấm ra ngoài (${dev})`, async ({ page }) => {
    const ph = await open(page, `a8?dev=${dev}&zoom=real`)
    const H = dev === 'ios' ? 852 : 873.33
    const input = ph.getByTestId('comment-input')
    await input.click()
    const kb = ph.getByTestId('keyboard')
    await expect(kb).toBeVisible()
    near(await rel(page, '[data-testid=keyboard]'), [0, H - 253.81, 393, 253.81], 'bàn phím')
    near(await rel(page, '[data-testid=comment-input]'), [16, H - 253.81 - 84.6 + 10.75, 361, 44], 'ô nhập trên bàn phím')
    await expect(ph.getByRole('button', { name: '写真・動画を共有' })).toHaveCount(0)

    // Gõ bằng phím mô phỏng.
    for (const k of 'hi') await kb.locator(`[data-k="${k}"]`).dispatchEvent('pointerdown')
    await expect(input).toHaveValue('hi')
    await kb.locator('[data-k=bs]').dispatchEvent('pointerdown')
    await expect(input).toHaveValue('h')
    await expect(input).toBeFocused()
    near(await rel(page, '[data-testid=comment-input]'), [16, H - 253.81 - 84.6 + 10.75, 251.2, 44], 'ô nhập khi có chữ')
    near(await rel(page, '[data-testid=send]'), [333, H - 253.81 - 84.6 + 10.75, 44, 44], 'nút gửi')

    await ph.getByTestId('pin-toggle').click()
    await expect(ph.getByTestId('pin-toggle')).toHaveAttribute('aria-pressed', 'true')
    await expect(input).toHaveAttribute('placeholder', 'ピン留めするコメントを入力')
    await input.fill('新曲たのしみ')
    await input.press('Enter')
    await expect(input).toHaveValue('')
    await expect(ph.getByTestId('pinbox')).toContainText('新曲たのしみ')
    await expect(ph.getByTestId('comment').last()).toContainText('新曲たのしみ')

    await ph.getByTestId('live-badge').click()
    await expect(kb).toHaveCount(0)
    await expect(input).not.toBeFocused()
  })
}

test('từ không phù hợp: phase 1 xoá lặng lẽ, phase 2 báo lỗi trên ô nhập', async ({ page }) => {
  let ph = await open(page, 'a8?zoom=real')
  const n = await ph.getByTestId('comment').count()
  await ph.getByTestId('comment-input').fill('ばか')
  await ph.getByTestId('comment-input').press('Enter')
  await expect(ph.getByTestId('comment-input')).toHaveValue('')
  await expect(ph.getByTestId('comment-error')).toHaveCount(0)
  expect(await ph.getByTestId('comment').count()).toBe(n)

  ph = await open(page, 'p14?phase=2&lang=en&zoom=real')
  await ph.getByTestId('comment-input').fill('idiot')
  await ph.getByTestId('comment-input').press('Enter')
  await expect(ph.getByTestId('comment-error')).toHaveText('This comment can’t be sent because it contains inappropriate words')
  await expect(ph.getByTestId('comment-input')).toHaveAttribute('aria-invalid', 'true')
  await ph.getByTestId('comment-input').press('Backspace')
  await expect(ph.getByTestId('comment-error')).toHaveCount(0)
})

test('nút trong các lớp phủ mới đủ 44 pt và không lấn nhau', async ({ page }) => {
  for (const q of ['a12', 'a6', 'p15?phase=2']) {
    await open(page, `${q}${q.includes('?') ? '&' : '?'}zoom=real`)
    expect(await hit44(page), q).toEqual([])
  }
  const ph = await open(page, 'a8?zoom=real')
  await ph.getByTestId('comment').last().click()
  expect(await hit44(page), 'cmenu').toEqual([])
})
