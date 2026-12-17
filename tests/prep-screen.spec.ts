// Màn chuẩn bị phát (A2 đến A5, E3, E5, P21): số đo theo v2.29 và các luồng bấm.
import { test, expect } from '@playwright/test'
import { hit44, near, openCase as open, rel } from './helpers'

for (const dev of ['ios', 'android'] as const) {
  test(`A2 khớp số đo v2.29 (${dev})`, async ({ page }) => {
    await open(page, `a2?dev=${dev}&zoom=real`)
    near(await rel(page, '[data-testid=screen-prep] button >> nth=0'), [16, 62.75, 44, 44], 'nút quay lại')
    near(await rel(page, '[data-testid=rail]'), [289.7, 128.3, 87.3, 224.3], 'cột nút')
    near(await rel(page, '[data-testid=rail] button >> nth=2'), [289.7, 288.7, 87.3, 63.8], 'nút マイク')
    const H = dev === 'ios' ? 852 : 873.33
    near(await rel(page, '[data-testid=prep-sheet]'), [0, H - 260.1, 393, 260.1], 'bảng dưới')
    near(await rel(page, '[data-testid=cover-empty]'), [16, H - 852 + 638.9, 90.1, 90.1], 'ô video chờ')
    near(await rel(page, '[data-testid=prep-sheet] footer button'), [16, H - 852 + 758, 361, 44], 'nút 配信する')
  })
}

test('camera, mic: nhãn và xem trước đổi theo; 反転 mờ và không tác dụng khi tắt camera', async ({ page }) => {
  const ph = await open(page, 'a2?zoom=real')
  await expect(ph.getByTestId('preview-cam')).toHaveAttribute('data-img', 'ph-full-haru')
  await ph.getByRole('button', { name: '反転' }).click()
  await expect(ph.getByTestId('preview-cam')).toHaveAttribute('data-img', 'ph-rear')
  await ph.getByRole('button', { name: 'マイク' }).click()
  await expect(ph.getByTestId('pv-chip')).toHaveText('マイクOFF：映像のみ配信')
  await ph.getByRole('button', { name: 'カメラ', exact: true }).click()
  await expect(ph.getByRole('button', { name: 'カメラOFF' })).toHaveAttribute('aria-pressed', 'false')
  await expect(ph.getByTestId('preview-camoff')).toContainText('カメラ・マイクOFF')
  await expect(ph.getByTestId('preview-camoff')).toContainText('視聴者には名前だけが表示され')
  await expect(ph.getByTestId('pv-chip')).toHaveCount(0)
  await expect(ph.getByRole('button', { name: '反転' })).toHaveAttribute('aria-disabled', 'true')
  await ph.getByRole('button', { name: '反転' }).click({ force: true })
  await ph.getByRole('button', { name: 'カメラOFF' }).click()
  await expect(ph.getByTestId('preview-cam')).toHaveAttribute('data-img', 'ph-rear')
})

test('A3 camera tắt: 音声のみ配信', async ({ page }) => {
  const ph = await open(page, 'a3?zoom=real')
  await expect(ph.getByTestId('preview-camoff')).toContainText('音声のみ配信')
  near(await rel(page, '[data-testid=preview-camoff] svg'), [176, 221, 40.9, 40.9], 'icon camera tắt')
})

test('A4, E5: chọn video chờ, xoá có hỏi lại; bảng không nhảy chiều cao', async ({ page }) => {
  await page.clock.install()
  const ph = await open(page, 'a4?zoom=real')
  await expect(ph.getByTestId('pick-sheet')).toBeVisible()
  near(await rel(page, '[data-testid=pick-sheet]'), [0, 520, 393, 332], 'sheet chọn video')
  const h0 = (await rel(page, '[data-testid=prep-sheet]'))[3]
  await ph.getByRole('button', { name: 'カメラロールから写真・動画を選択' }).click()
  // v3.07: mở thư viện, không tự gán. v3.08 (Linh chốt): thư viện như A17, cả ảnh và video.
  await expect(ph.getByTestId('cover-lib')).toBeVisible()
  await expect(ph.getByTestId('cover-lib').getByTestId('media-item')).toHaveCount(6)
  await expect(ph.getByTestId('cover-lib').getByRole('button', { name: /^動画 \d/ })).toHaveCount(2)
  await expect(ph.getByTestId('cover-lib').getByRole('button', { name: /^写真 \d$/ })).toHaveCount(4)
  // Chọn ảnh làm ふた絵: ô ふた絵 hiện ảnh, không có thời lượng video.
  await ph.getByTestId('cover-lib').getByTestId('media-item').first().click()
  await page.clock.runFor(1000)
  await expect(ph.locator('[data-testid=cover-set] [style*=ph-thumb2]')).toHaveCount(1)
  await expect(ph.getByTestId('cover-set')).not.toContainText('0:04')
  await ph.getByRole('button', { name: '変更する' }).last().click()
  await ph.getByRole('button', { name: 'カメラロールから写真・動画を選択' }).click()
  await ph.getByTestId('cover-lib').getByTestId('media-item').nth(1).click()
  await expect(ph.getByTestId('loading')).toBeVisible()
  await page.clock.runFor(1000)
  await expect(ph.getByTestId('cover-set')).toBeVisible()
  expect((await rel(page, '[data-testid=prep-sheet]'))[3], 'chiều cao bảng khi có video chờ').toBeCloseTo(h0, 1)
  await ph.getByRole('button', { name: '解除' }).click()
  near(await rel(page, '[role=alertdialog]'), [36.5, 357, 320, 138], 'hộp thoại 解除')
  const btns = ph.locator('[role=alertdialog] button')
  expect((await btns.nth(0).boundingBox())!.width).toBeCloseTo((await btns.nth(1).boundingBox())!.width, 1)
  await btns.nth(1).click()
  await expect(ph.getByTestId('cover-empty')).toBeVisible()

  await open(page, 'e5?zoom=real')
  await ph.getByRole('button', { name: '設定する' }).click()
  await ph.getByRole('button', { name: 'カメラロールから写真・動画を選択' }).click()
  await ph.getByTestId('media-item').first().click()
  await page.clock.runFor(1000)
  await expect(ph.getByRole('alertdialog')).toContainText('ファイルの取得に失敗しました')
  await ph.getByRole('alertdialog').getByRole('button').click()
  await expect(ph.getByTestId('cover-empty')).toBeVisible()
})

test('A5 chưa cấp quyền: ẩn cột nút, khoá 配信する; 設定へ mở khoá', async ({ page }) => {
  const ph = await open(page, 'a5?zoom=real')
  await expect(ph.getByTestId('rail')).toHaveCount(0)
  await expect(ph.getByRole('button', { name: '配信する' })).toBeDisabled()
  near(await rel(page, '[data-testid=preview-perm] button'), [162.5, 345.6, 68, 44], 'nút 設定へ')
  await ph.getByRole('button', { name: '設定へ' }).click()
  await expect(ph.getByTestId('rail')).toBeVisible()
  await expect(ph.getByRole('button', { name: '配信する' })).toBeEnabled()
})

test('E3 lỗi khi phát: đếm 3, 2, 1 rồi ERR-001, 再試行 thì lên sóng (v3.06)', async ({ page }) => {
  await page.clock.install()
  const ph = await open(page, 'e3?zoom=real')
  await ph.getByRole('button', { name: '配信する' }).click()
  await page.clock.runFor(3200)
  near(await rel(page, '[role=alertdialog]'), [36.5, 334, 320, 184], 'hộp thoại ERR-001')
  await ph.getByRole('button', { name: '閉じる' }).click()
  await expect(ph.getByTestId('screen-prep')).toBeVisible()
  await ph.getByRole('button', { name: '配信する' }).click()
  await page.clock.runFor(3200)
  await ph.getByRole('button', { name: '再試行' }).click()
  await page.clock.runFor(3200)
  await expect(ph.getByTestId('screen-prep')).toHaveCount(0)
})

test('P21: thumbnail, người đang phát, đổi thumbnail', async ({ page }) => {
  await page.clock.install()
  const ph = await open(page, 'p21?phase=2&zoom=real')
  await expect(ph.getByTestId('now-live')).toHaveText('現在 2人が配信中: 大森元貴, 藤澤涼架')
  near(await rel(page, '[data-testid=prep-sheet]'), [0, 452.3, 393, 399.7], 'bảng P21')
  await ph.getByRole('button', { name: '変更する' }).click()
  await ph.getByRole('button', { name: 'カメラロールから選択' }).click()
  // v3.07: thư viện chỉ ảnh; ảnh đã chọn hiện ở dòng thumbnail.
  await expect(ph.getByTestId('thumb-lib').getByTestId('media-item')).toHaveCount(6)
  await expect(ph.getByTestId('thumb-lib')).toContainText('写真のみ表示')
  await ph.getByTestId('media-item').nth(2).click()
  await page.clock.runFor(800)
  await expect(ph.locator('[data-testid=prep-sheet] [style*=ph-kai]')).toHaveCount(1)
  await ph.getByRole('button', { name: '変更する' }).click()
  await expect(ph.getByTestId('prep-sheet')).toContainText('あなたが設定した画像')
  // Thanh nắm, chọn ảnh, về ảnh mặc định, キャンセル.
  await expect(ph.getByTestId('pick-sheet').getByRole('button')).toHaveCount(4)
})

test('thanh nắm thu gọn và mở lại bảng; nút quay lại về danh sách', async ({ page }) => {
  const ph = await open(page, 'a2?zoom=real')
  await ph.getByTestId('grab').click()
  await expect(ph.getByTestId('prep-row')).toHaveCount(0)
  await expect(ph.getByTestId('prep-sheet')).toContainText('ふた絵なし')
  await ph.getByTestId('grab').click()
  await expect(ph.getByTestId('prep-row')).toHaveCount(1)
  await ph.getByRole('button', { name: 'ライブ一覧へ' }).click()
  await expect(ph.getByTestId('screen-list')).toBeVisible()
})

test('màn chuẩn bị: mọi nút giữ trọn vùng bấm 44 pt', async ({ page }) => {
  await page.clock.install()
  for (const q of ['a2', 'a3', 'a5', 'p21?phase=2']) {
    await open(page, `${q}${q.includes('?') ? '&' : '?'}zoom=real`)
    expect(await hit44(page), q).toEqual([])
  }
  const ph = await open(page, 'a2?zoom=real')
  await ph.getByRole('button', { name: '設定する' }).click()
  await ph.getByRole('button', { name: 'カメラロールから写真・動画を選択' }).click()
  expect(await hit44(page), 'thư viện video').toEqual([])
  await ph.getByTestId('media-item').first().click()
  await page.clock.runFor(1000)
  expect(await hit44(page), 'có video chờ').toEqual([])
})
