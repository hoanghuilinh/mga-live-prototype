// Màn live nằm ngang (Đợt 3c, landShell của v2.29) và thanh home trên nền tối. Số đo so với góc màn điện thoại.
import { test, expect } from '@playwright/test'
import { hit44, near, openCase as open, rel } from './helpers'

// Máy nằm ngang rộng 912 pt: cửa sổ đủ rộng để xem ở 100% (không thu nhỏ).
test.use({ viewport: { width: 1600, height: 1000 } })

test('A8 ngang (iPhone) khớp số đo v2.29', async ({ page }) => {
  await page.clock.install()
  const ph = await open(page, 'a8?or=land&zoom=real')
  await expect(page.getByTestId('device').filter({ visible: true })).toHaveAttribute('data-or', 'land')
  near(await rel(page, '[data-testid=vp]'), [40.94, 0, 811.06, 393], 'vùng màn chừa tai thỏ')
  near(await rel(page, '[data-testid=end]'), [51.8, 10.7, 44, 44], 'nút X')
  near(await rel(page, '[data-testid=live-badge]'), [104, 22.7, 59.3, 20], 'nhãn LIVE')
  near(await rel(page, '[data-testid=viewers]'), [171.5, 22.7, 63.6, 20], 'chip người xem')
  near(await rel(page, '[data-testid=stage-chip]'), [243.3, 22.7, 56.7, 20], 'chip 4/12')
  near(await rel(page, '[data-testid=ltopr]'), [411.6, 10.9, 148.4, 43.7], 'cụm nút phải')
  near(await rel(page, '[data-tile=a_ren]'), [170.6, 62.8, 151.5, 151.5], 'ô 1')
  near(await rel(page, '[data-tile=a_haru]'), [327.5, 219.7, 151.5, 151.5], 'ô của mình')
  near(await rel(page, '[data-testid=lpanel]'), [573.6, 10.9, 267.5, 371.2], 'khung cột bình luận')
  near(await rel(page, '[data-testid=comments]'), [584.5, 21.8, 245.6, 292], 'cột bình luận')
  near(await rel(page, '[data-testid=comment-form]'), [581.8, 329.9, 251.1, 44], 'ô nhập')
  near(await rel(page, '[data-testid=comment-input]'), [581.8, 329.9, 198.9, 44], 'ô chữ')
  await expect(ph.getByTestId('home-indicator')).toHaveAttribute('data-light', '')
})

test('A8 ngang (Android): vùng màn chừa 30 pt bên trái', async ({ page }) => {
  await open(page, 'a8?or=land&dev=android&zoom=real')
  near(await rel(page, '[data-testid=vp]'), [30.02, 0, 843.31, 393], 'vùng màn')
  near(await rel(page, '[data-tile=a_ren]'), [159.6, 62.8, 151.5, 151.5], 'ô 1')
  near(await rel(page, '[data-testid=comment-form]'), [603.2, 329.9, 251.1, 44], 'ô nhập')
})

test('A6 ngang (v3.06): cột bình luận đủ dài, viên ふた絵 cạnh ô nhập', async ({ page }) => {
  const ph = await open(page, 'a6?or=land&zoom=real')
  await expect(ph.getByTestId('to-camera')).toHaveCount(0)
  await expect(ph.getByTestId('cover-pill')).toBeVisible()
  const a8 = await open(page, 'a8?or=land&zoom=real')
  await expect(a8.getByTestId('comments')).toBeVisible()
  const full = await rel(page, '[data-testid=comments]')
  await open(page, 'a6?or=land&zoom=real')
  near(await rel(page, '[data-testid=comments]'), full, 'cột bình luận như A8')
})

test('A9 ngang: phóng to ô, dải ô nhỏ dọc', async ({ page }) => {
  const ph = await open(page, 'a9?or=land&zoom=real')
  await ph.locator('[data-tile=a_ren]').click()
  near(await rel(page, '[data-tile=a_ren]'), [51.8, 62.8, 308.4, 308.4], 'ô phóng to')
  near(await rel(page, '[data-testid=strip]'), [373.9, 62.8, 71, 308.4], 'dải dọc')
  near(await rel(page, '[data-tile=sa_ren]'), [373.9, 62.4, 65.5, 65.5], 'ô nhỏ đầu')
})

test('bàn phím ngang cao 174.67, ô nhập dời lên; thanh home tối khi bàn phím mở', async ({ page }) => {
  const ph = await open(page, 'a8?or=land&zoom=real')
  await ph.getByTestId('comment-input').click()
  near(await rel(page, '[data-testid=keyboard]'), [40.94, 218.33, 811.06, 174.67], 'bàn phím')
  near(await rel(page, '[data-testid=comment-form]'), [581.8, 155.2, 251.1, 44], 'ô nhập trên bàn phím')
  near(await rel(page, '[data-testid=keyboard] [data-k=q]'), [121.8, 222.4, 60.04, 35.48], 'phím q')
  await expect(ph.getByTestId('home-indicator')).not.toHaveAttribute('data-light', '')
})

test('kết thúc phát khi nằm ngang: màn tổng kết trở về dọc (isLand của v2.29)', async ({ page }) => {
  const ph = await open(page, 'p15?phase=2&or=land&zoom=real')
  const dev = page.getByTestId('device').filter({ visible: true })
  await expect(dev).toHaveAttribute('data-or', 'land')
  await ph.getByRole('alertdialog').getByRole('button', { name: '配信を終了' }).click()
  await expect(ph.getByTestId('screen-summary')).toBeVisible()
  await expect(dev).toHaveAttribute('data-or', 'port')
})

test('thanh home: trắng trên màn live dọc, tối khi sheet sáng mở', async ({ page }) => {
  const ph = await open(page, 'a8?zoom=real')
  const home = ph.getByTestId('home-indicator')
  await expect(home).toHaveAttribute('data-light', '')
  await ph.getByTestId('comment').last().click()
  await expect(home).not.toHaveAttribute('data-light', '')
})

test('màn ngang: mọi nút giữ trọn vùng bấm 44 pt', async ({ page }) => {
  for (const q of ['a8', 'a6', 'p14?phase=2', 'a16']) {
    await open(page, `${q}${q.includes('?') ? '&' : '?'}or=land&zoom=real`)
    expect(await hit44(page), q).toEqual([])
  }
})

test('A6 ngang: số đếm ngược nằm giữa màn', async ({ page }) => {
  await page.clock.install()
  const ph = await open(page, 'a6?or=land&zoom=real')
  await ph.getByTestId('cover-pill').click()
  await ph.getByTestId('cover-to-camera').click()
  const [, y, , h] = await rel(page, '[data-testid=countdown]')
  expect(y).toBe(0)
  expect(h).toBe(393)
})

test('A6 ngang phase 2 (v3.06): viên ふた絵 thu thành nút tròn, ô nhập còn đủ rộng ở English', async ({ page }) => {
  const ph = await open(page, 'a6?or=land&lang=en&phase=2&zoom=real')
  const pill = await rel(page, '[data-testid=cover-pill]')
  expect(pill[2]).toBeCloseTo(44, 0)
  expect((await rel(page, '[data-testid=comment-input]'))[2]).toBeGreaterThan(120)
  await expect(ph.getByTestId('comment-input')).toHaveAttribute('placeholder', 'Add a comment')
})
