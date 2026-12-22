// Màn live của nghệ sĩ, chiều dọc (A7 đến A16 trừ A6, A12; P13, P14): số đo theo v2.29 và diễn biến theo thời gian.
import { test, expect, type Page } from '@playwright/test'
import { hit44, near, openCase as open, rel } from './helpers'

const tiles = (page: Page) => page.locator('[data-testid=phone]:visible [data-tile]')

for (const dev of ['ios', 'android'] as const) {
  test(`A8 khớp số đo v2.29 (${dev})`, async ({ page }) => {
    await page.clock.install()
    await open(page, `a8?dev=${dev}&zoom=real`)
    near(await rel(page, '[data-testid=end]'), [16, 62.75, 44, 44], 'nút X')
    near(await rel(page, '[data-testid=live-badge]'), [68.2, 74.8, 59.3, 20], 'nhãn LIVE')
    near(await rel(page, '[data-testid=screen-live] button[aria-label=マイク]'), [333, 62.75, 44, 44], 'nút マイク')
    near(await rel(page, '[data-testid=stage-chip]'), [16, 114.6, 56.7, 20], 'chip 4/12')
    near(await rel(page, '[data-tile=a_ren]'), [16.4, 178.7, 177.4, 177.4], 'ô 1')
    near(await rel(page, '[data-tile=a_haru]'), [199.2, 361.6, 177.4, 177.4], 'ô của mình')
    near(await rel(page, '[data-testid=pinbox]'), [16, 567.6, 361, 44], 'bình luận ghim')
    near(await rel(page, '[data-testid=screen-live] form input'), [16, dev === 'ios' ? 778.2 : 799.5, 306.1, 44], 'ô nhập (bám đáy màn)')
  })
}

test('chip số người trên sân khấu và chip người xem nằm thẳng hàng ở cả hai giai đoạn (v3.23)', async ({ page }) => {
  for (const q of ['a8?', 'p13?phase=2&', 'p14?phase=2&']) {
    await open(page, `${q}zoom=real`)
    const [, a] = await rel(page, '[data-testid=stage-chip] [data-slot=badge], [data-slot=badge][data-testid=stage-chip]')
    const [, b] = await rel(page, '[data-testid=viewers]')
    expect(Math.abs(a - b), q).toBeLessThan(0.5)
  }
})

test('icon trong mọi nút kính mờ là 20 pt (màn live và màn chuẩn bị)', async ({ page }) => {
  for (const q of ['a8', 'a2']) {
    await open(page, `${q}?zoom=real`)
    const sizes = await page
      .locator('[data-testid=phone]:visible button.backdrop-blur-\\[16px\\] svg, [data-testid=phone]:visible [data-testid=rail] svg')
      .evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().width * 10) / 10))
    expect(sizes.length, q).toBeGreaterThan(2)
    expect(new Set(sizes), q).toEqual(new Set([20]))
  }
})

test('lưới 12 người 4 cột (A16) và 1 người cả vùng (P14, đồng hồ chạy)', async ({ page }) => {
  await page.clock.install()
  await open(page, 'a16?zoom=real')
  await expect(tiles(page)).toHaveCount(12)
  near(await rel(page, '[data-tile=a_ren]'), [16.4, 224.5, 86, 86], 'ô 1 của 12')
  await expect(page.locator('[data-testid=phone]:visible [data-testid=stage-chip]')).toHaveText('12/12')

  const ph = await open(page, 'p14?phase=2&zoom=real')
  near(await rel(page, '[data-tile=a_haru]'), [16, 161, 361, 395.7], 'ô duy nhất')
  await expect(ph.getByTestId('live-badge')).toHaveText('18:42')
  await page.clock.runFor(2000)
  await expect(ph.getByTestId('live-badge')).toHaveText('18:44')
})

test('A13 nghệ sĩ khác rời, A14 nghệ sĩ khác vào: lưới đổi và có dòng hệ thống', async ({ page }) => {
  await page.clock.install()
  const ph = await open(page, 'a13?zoom=real')
  await expect(tiles(page)).toHaveCount(4)
  await page.clock.runFor(3100)
  await expect(tiles(page)).toHaveCount(3)
  await expect(ph.getByTestId('sys-row').last()).toHaveText('アーティストが配信を終了しました')

  await open(page, 'a14?zoom=real')
  await page.clock.runFor(3100)
  await expect(tiles(page)).toHaveCount(4)
  await expect(ph.getByTestId('sys-row').last()).toHaveText('アーティストが配信を開始しました')
})

test('A11 chạy nền rồi quay lại, A15 chưa có hình rồi có hình', async ({ page }) => {
  await page.clock.install()
  const ph = await open(page, 'a11?zoom=real')
  await expect(ph.locator('[data-tile=a_ren]')).toHaveAttribute('data-kind', 'blk')
  await page.clock.runFor(6100)
  await expect(ph.locator('[data-tile=a_ren]')).toHaveAttribute('data-kind', 'photo')

  await open(page, 'a15?zoom=real')
  await expect(ph.locator('[data-tile=a_kai]')).toHaveAttribute('data-kind', 'blk')
  await page.clock.runFor(4100)
  await expect(ph.locator('[data-tile=a_kai]')).toHaveAttribute('data-kind', 'photo')
})

test('bình luận mới mỗi 2,3 giây; nhãn ô: mic tắt chỉ có icon, GUEST chỉ ở khách', async ({ page }) => {
  await page.clock.install()
  const ph = await open(page, 'a8?zoom=real')
  const last = () => ph.getByTestId('comment').last().textContent()
  const before = await last()
  await page.clock.runFor(2400)
  expect(await last()).not.toBe(before)
  await expect(ph.locator('[data-tile=a_kai] [data-testid=tile-label]')).toHaveText('')
  await expect(ph.locator('[data-tile=a_kai] [data-testid=tile-label] svg')).toHaveCount(1)

  await open(page, 'a9?zoom=real')
  await expect(ph.locator('[data-tile=g_mika] [data-testid=tile-label]')).toHaveText('GUEST')
  await expect(ph.locator('[data-tile=a_ren] [data-testid=tile-label]')).toHaveCount(0)
})

test('tắt camera, mic của mình: ô đổi theo', async ({ page }) => {
  const ph = await open(page, 'a8?zoom=real')
  await ph.getByRole('button', { name: 'カメラ', exact: true }).click()
  await expect(ph.locator('[data-tile=a_haru]')).toHaveAttribute('data-kind', 'nick')
  await ph.getByRole('button', { name: 'マイク', exact: true }).click()
  await expect(ph.locator('[data-tile=a_haru]')).toHaveAttribute('aria-label', 'あなた、マイクOFF')
})

test('màn live: mọi nút giữ trọn vùng bấm 44 pt', async ({ page }) => {
  for (const q of ['a8', 'a16', 'p14?phase=2']) {
    await open(page, `${q}${q.includes('?') ? '&' : '?'}zoom=real`)
    expect(await hit44(page), q).toEqual([])
  }
})
