// Đợt 6b, 6c: fan lên sân khấu (D4, D5, D6, D13, D14), chia sẻ buổi live (P22), cửa sổ nhỏ (P25). Số đo lấy từ v2.29.
import { test, expect } from '@playwright/test'
import { hit44, near, openCase as open, rel } from './helpers'

test.use({ viewport: { width: 1600, height: 1000 } })

test('D4 lời mời: vòng đếm, xem trước, 3 dòng, nút tham gia; đếm về 0 thì tự đóng', async ({ page }) => {
  await page.clock.install()
  const ph = await open(page, 'd4?zoom=real')
  const sh = ph.getByTestId('fan-invite')
  await expect(sh).toBeVisible()
  // Đồng hồ vẫn chạy thật: đọc số ngay khi sheet hiện, trước các phép đo.
  await expect(ph.getByTestId('inv-left')).toContainText(/^(30|29)/)
  expect((await rel(page, '[data-testid=fan-invite]'))[1]).toBeCloseTo(277, 0)
  near(await rel(page, '[data-testid=inv-preview]'), [16, 472.9, 120.1, 120.1], 'xem trước')
  near(await rel(page, '[data-testid=inv-accept]'), [16, 706, 361, 44], 'nút 参加する')
  for (const r of ['inv-cam', 'inv-mic', 'inv-flip']) expect((await rel(page, `[data-testid=${r}]`))[3]).toBeGreaterThanOrEqual(44)
  expect(await hit44(page)).toEqual([])
  await page.clock.runFor(30500)
  await expect(sh).toHaveCount(0)
  await expect(ph.getByTestId('screen-fanWatch')).toBeVisible()
})

test('D4 tham gia: lên sân khấu, ô của mình có nhãn あなた · GUEST', async ({ page }) => {
  const ph = await open(page, 'd4?zoom=real')
  await ph.getByTestId('inv-accept').click()
  await expect(ph.getByTestId('screen-fanStage')).toBeVisible()
  await expect(ph.locator('[data-tile=g_ringo] [data-testid=tile-label]')).toHaveText(/あなた\s*·\s*GUEST/)
})

test('D4 tiếng Anh, Android: từ chối đóng sheet, vẫn xem', async ({ page }) => {
  const ph = await open(page, 'd4?lang=en&dev=android&zoom=real')
  await expect(ph.getByTestId('fan-invite')).toContainText('invited to the stage')
  expect(await hit44(page)).toEqual([])
  await ph.getByTestId('inv-decline').click()
  await expect(ph.getByTestId('fan-invite')).toHaveCount(0)
  await expect(ph.getByTestId('screen-fanWatch')).toBeVisible()
})

test('D5 trên sân khấu: 退出, chip, nút điều khiển, lưới; 退出 hỏi rồi về màn xem', async ({ page }) => {
  const ph = await open(page, 'd5?zoom=real')
  near(await rel(page, '[data-testid=leave]'), [16, 62.8, 54, 44], 'nút 退出')
  near(await rel(page, `[aria-label="反転"]`), [234.1, 62.8, 44, 44], 'nút 反転')
  near(await rel(page, `[aria-label="カメラ"]`), [283.5, 62.8, 44, 44], 'nút カメラ')
  near(await rel(page, `[aria-label="マイク"]`), [333, 62.8, 44, 44], 'nút マイク')
  expect((await rel(page, '[data-tile=a_ren]'))[1]).toBeCloseTo(178.7, 0)
  await expect(ph.locator('[data-tile=g_ringo] [data-testid=tile-label]')).toHaveText(/あなた\s*·\s*GUEST/)
  expect(await hit44(page)).toEqual([])
  await ph.getByTestId('leave').click()
  const dlg = ph.getByRole('alertdialog')
  await expect(dlg).toContainText('ステージを退出しますか')
  await dlg.getByRole('button', { name: 'ステージを退出' }).click()
  await expect(ph.getByTestId('screen-fanWatch')).toBeVisible()
  await expect(ph.locator('[data-tile=g_ringo]')).toHaveCount(0)
})

test('D5 ngang: lưới giữa, cột bình luận, 4 nút bên phải', async ({ page }) => {
  const ph = await open(page, 'd5?or=land&zoom=real')
  await expect(ph.getByTestId('ltopr')).toBeVisible()
  const r = await rel(page, '[data-testid=ltopr]')
  expect(r[0]).toBeCloseTo(359.4, 0)
  expect(r[0] + r[2]).toBeCloseTo(560, 0)
  expect((await rel(page, '[data-tile=a_ren]'))[1]).toBeCloseTo(62.8, 0)
  expect(await hit44(page)).toEqual([])
})

test('D6 nghệ sĩ tắt mic của fan: sau 2,5 giây có toast, ô có icon mic tắt', async ({ page }) => {
  await page.clock.install()
  const ph = await open(page, 'd6?zoom=real')
  await page.clock.runFor(2600)
  await expect(ph.getByTestId('toast')).toContainText('アーティストがあなたのマイクをオフにしました')
  await expect(ph.locator('[aria-label="マイク"]')).toHaveCount(1)
})

test('D13 nghệ sĩ mời rời sân khấu: sau 3 giây về màn xem, toast trung tính', async ({ page }) => {
  await page.clock.install()
  const ph = await open(page, 'd13?zoom=real')
  await expect(ph.getByTestId('screen-fanStage')).toBeVisible()
  await page.clock.runFor(3100)
  await expect(ph.getByTestId('screen-fanWatch')).toBeVisible()
  await expect(ph.getByTestId('toast')).toContainText('このまま視聴を続けられます')
})

test('D14 quyền camera iOS: 許可しない thì lời mời không có camera, có lưu ý 設定へ', async ({ page }) => {
  const ph = await open(page, 'd14?zoom=real')
  const os = ph.getByTestId('os-perm')
  await expect(os).toBeVisible()
  const b = await rel(page, '[data-testid=os-perm]')
  near(b, [54.6, 341.7, 283.8, 193.2], 'hộp thoại quyền')
  await ph.getByRole('button', { name: '許可しない' }).click()
  await expect(ph.getByTestId('fan-invite')).toBeVisible()
  await expect(ph.getByTestId('cam-denied')).toBeVisible()
  await expect(ph.getByTestId('inv-cam')).toHaveAttribute('aria-checked', 'false')
  // Bật camera khi chưa có quyền: toast nhắc, công tắc giữ tắt.
  await ph.getByTestId('inv-cam').click()
  await expect(ph.getByTestId('toast')).toBeVisible()
  expect(await hit44(page)).toEqual([])
})

test('D14 quyền camera Android: 2 nút xếp dọc, cho phép thì camera bật', async ({ page }) => {
  const ph = await open(page, 'd14?dev=android&zoom=real')
  near(await rel(page, '[data-testid=os-perm]'), [35.5, 331.6, 322, 234.7], 'hộp thoại Android')
  await ph.getByRole('button', { name: 'アプリの使用時のみ' }).click()
  await expect(ph.getByTestId('cam-denied')).toHaveCount(0)
  await expect(ph.getByTestId('inv-cam')).toHaveAttribute('aria-checked', 'true')
})

test('P22 chia sẻ: thẻ link, sao chép đổi chữ tại chỗ, ほかのアプリ mở menu của máy', async ({ page }) => {
  await page.clock.install()
  const ph = await open(page, 'p22?phase=2&zoom=real')
  await expect(ph.getByTestId('share-sheet')).toBeVisible()
  expect((await rel(page, '[data-testid=share-sheet]'))[1]).toBeCloseTo(179.5, 0)
  near(await rel(page, '[data-testid=copy-link]'), [16, 706, 361, 44], 'リンクをコピー')
  expect(await hit44(page)).toEqual([])
  await ph.getByTestId('copy-link').click()
  await expect(ph.getByTestId('copy-link')).toContainText('コピーしました')
  await page.clock.runFor(2000)
  await expect(ph.getByTestId('copy-link')).toContainText('リンクをコピー')
  await ph.getByTestId('os-share').click()
  await expect(ph.getByTestId('os-share-sheet')).toBeVisible()
  expect((await rel(page, '[data-testid=os-share-sheet]'))[1]).toBeCloseTo(578.1, 0)
  await ph.getByTestId('os-osCopy').click()
  await expect(ph.getByTestId('toast')).toBeVisible()
  await expect(ph.getByTestId('os-share-sheet')).toHaveCount(0)
})

test('P25 cửa sổ nhỏ: 229 pt, nút đóng và mở rộng 44 pt; mở rộng về màn xem', async ({ page }) => {
  const ph = await open(page, 'p25?zoom=real')
  near(await rel(page, '[data-testid=pip]'), [147.75, 472.65, 229.25, 229.25], 'cửa sổ PiP')
  near(await rel(page, '[data-testid=pip-close]'), [153.75, 478.65, 44, 44], 'nút đóng')
  expect(await hit44(page)).toEqual([])
  await ph.getByTestId('pip-close').click()
  await expect(ph.getByTestId('pip')).toHaveCount(0)
  await page.getByRole('button', { name: /やり直す/ }).click()
  await ph.getByTestId('pip-open').click()
  await expect(ph.getByTestId('screen-fanWatch')).toBeVisible()
})

// Đợt 8: so 81 trang với v2.29, các chỗ lệch ở chiều ngang và Android.
test('Ngang: sheet cách mép trên 16 pt, nút cuối sheet luôn thấy (D4, P22)', async ({ page }) => {
  for (const [id, btn] of [
    ['d4', 'inv-decline'],
    ['p22', 'os-share'],
  ]) {
    const ph = await open(page, `${id}?or=land&zoom=real`)
    const sh = await rel(page, '[role=dialog]')
    expect(sh[1]).toBeCloseTo(16, 0)
    const b = await rel(page, `[data-testid=${btn}]`)
    expect(b[1] + b[3]).toBeLessThanOrEqual(393 - 34)
    await expect(ph.getByTestId(btn)).toBeInViewport()
    expect(await hit44(page)).toEqual([])
  }
})

test('D14 ngang: hộp xin quyền camera ở giữa màn', async ({ page }) => {
  await open(page, 'd14?or=land&zoom=real')
  const r = await rel(page, '[data-testid=os-perm]')
  expect(r[1] + r[3] / 2).toBeCloseTo(393 / 2, 0)
})

test('P23 ngang: nút quay lại, ảnh chờ OFF AIR ở khung sân khấu, cột phải trống; P20 ngang nền tối', async ({ page }) => {
  const ph = await open(page, 'p23?or=land&zoom=real')
  await expect(ph.getByTestId('fan-back')).toBeVisible()
  near(await rel(page, '[data-testid=wait-hero]'), [51.8, 62.8, 545.8, 307], 'ảnh chờ')
  await expect(ph.getByTestId('comment-input')).toHaveCount(0)
  expect(await hit44(page)).toEqual([])
  // v3.03: P20 ở chế độ ngang vẫn dọc như v2.29 (trước đó bố cục ngang cắt mất thẻ buổi tiếp theo).
  const p20 = await open(page, 'p20?or=land&zoom=real')
  const box = (await p20.boundingBox())!
  expect(box.width).toBeLessThan(box.height)
  await expect(p20.getByTestId('upcoming')).toBeInViewport({ ratio: 1 })
})

test('D16 ngang: danh sách bình luận vẫn chạy (không có nút 新着コメント ở chiều ngang)', async ({ page }) => {
  const ph = await open(page, 'd16?or=land&zoom=real')
  await expect(ph.getByTestId('comment').last()).toContainText('ありがとう')
  await expect(ph.getByTestId('new-pill')).toHaveCount(0)
})

test('D17 fan mở bàn phím: lớp tối phía trên bàn phím như màn live', async ({ page }) => {
  for (const q of ['d17?zoom=real', 'd17?or=land&zoom=real']) {
    const ph = await open(page, q)
    await expect(ph.getByTestId('kb-scrim')).toHaveCount(1)
  }
})

test('Sheet 参加者 trên Android cao 80% màn như v2.29', async ({ page }) => {
  await open(page, 'p7?dev=android&zoom=real')
  const r = await rel(page, '[data-testid=parts]')
  expect(r[3]).toBeCloseTo(679, 0)
})
