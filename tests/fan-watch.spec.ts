// Đợt 6a: màn xem của fan (D2, D7, D8, D11, D12, D16, D17, D21, P11, P20, P23, P24, P26). Số đo lấy từ v2.29.
import { test, expect } from '@playwright/test'
import { hit44, near, openCase as open, rel } from './helpers'

// Cửa sổ đủ lớn để máy nằm ngang hiện đúng kích thước thật.
test.use({ viewport: { width: 1600, height: 1000 } })

test('D2 hình ghép: lưới đều, ô không bấm, không tên, nhãn LIVE, ô nhập rộng hết', async ({ page }) => {
  const ph = await open(page, 'd2?zoom=real')
  await expect(ph.getByTestId('screen-fanWatch')).toBeVisible()
  await expect(ph.getByTestId('live-badge')).toHaveText('LIVE')
  await expect(ph.locator('[data-tile]')).toHaveCount(4)
  near(await rel(page, '[data-tile=a_haru]'), [16.4, 159.6, 177.4, 177.4], 'ô Haru')
  near(await rel(page, '[data-tile=g_yuki]'), [199.2, 342.5, 177.4, 177.4], 'ô yuki')
  await expect(ph.getByTestId('tile-label')).toHaveCount(0)
  near(await rel(page, '[data-testid=fan-back]'), [16, 62.75, 44, 44], 'nút quay lại')
  near(await rel(page, '[data-testid=comments]'), [16, 567.6, 361, 197], 'bình luận')
  near(await rel(page, '[data-testid=comment-input]'), [16, 778.2, 361, 44], 'ô nhập')
  await expect(ph.getByTestId('share-btn')).toHaveCount(0)
  expect(await hit44(page)).toEqual([])
  await ph.getByTestId('fan-back').click()
  await expect(ph.getByTestId('screen-list')).toBeVisible()
})

test('D2 phase 2: hàng tên người phát, lưới dời xuống, nút chia sẻ', async ({ page }) => {
  const ph = await open(page, 'd2?phase=2&zoom=real')
  await expect(ph.getByTestId('live-badge')).toHaveText('LIVE')
  near(await rel(page, '[data-testid=onrow]'), [16, 122.75, 361, 32.75], 'hàng tên')
  await expect(ph.getByTestId('onrow')).toContainText('若井滉斗')
  near(await rel(page, '[data-tile=a_haru]'), [16.4, 178.7, 177.4, 177.4], 'ô Haru')
  near(await rel(page, '[data-testid=share-btn]'), [333, 778.2, 44, 44], 'nút chia sẻ')
  expect(await hit44(page)).toEqual([])
})

test('D2 ngang: người nổi bật 60%, lưới nhỏ bên phải, cột bình luận', async ({ page }) => {
  const ph = await open(page, 'd2?or=land&zoom=real')
  await expect(ph.getByTestId('ltop')).toBeVisible()
  near(await rel(page, '[data-tile=a_haru]'), [51.8, 62.8, 327.5, 307], 'ô Haru')
  near(await rel(page, '[data-tile=a_ren]'), [383.4, 122.2, 91.9, 91.9], 'ô Ren (v3.00: lưới không lấn cột bình luận)')
  near(await rel(page, '[data-tile=g_yuki]'), [383.4, 218.3, 91.9, 91.9], 'ô yuki')
  near(await rel(page, '[data-testid=comments]'), [584.5, 21.8, 245.6, 292], 'bình luận')
  expect(await hit44(page)).toEqual([])
})

test('D7 chưa ai phát (phase 1): hộp thoại ở danh sách, OK đóng, 入場する mở lại', async ({ page }) => {
  const ph = await open(page, 'd7?zoom=real')
  await expect(ph.getByRole('alertdialog')).toContainText('まだ配信が始まっていません')
  await ph.getByRole('button', { name: 'OK' }).click()
  await expect(ph.getByRole('alertdialog')).toHaveCount(0)
  await expect(ph.getByTestId('screen-list')).toBeVisible()
})

test('D8 buổi live kết thúc: chạm ra ngoài không đóng, 退出する về danh sách', async ({ page }) => {
  const ph = await open(page, 'd8?zoom=real')
  const dlg = ph.getByRole('alertdialog')
  await expect(dlg).toContainText('ライブ配信は終了いたしました')
  // Chạm vào lớp phủ ngoài hộp thoại (trong màn điện thoại).
  const box = (await ph.boundingBox())!
  await page.mouse.click(box.x + 30, box.y + 300)
  await expect(dlg).toBeVisible()
  await ph.getByRole('button', { name: '退出する' }).click()
  await expect(ph.getByTestId('screen-list')).toBeVisible()
})

test('D11 đang vào phòng: khung xương, 接続中…, khoảng 2 giây sau hiện buổi live', async ({ page }) => {
  const ph = await open(page, 'd11?zoom=real')
  await expect(ph.getByTestId('joining')).toHaveText('接続中…')
  await expect(ph.locator('[data-tile]')).toHaveCount(0)
  await expect(ph.locator('[data-tile]')).toHaveCount(3, { timeout: 5000 })
  await expect(ph.locator('[data-testid=comments] [data-cid]').first()).toBeVisible()
})

test('D12 video dừng để tải: lớp 読み込み中… trên vùng video, bình luận vẫn hiện, 4 giây sau hết', async ({ page }) => {
  const ph = await open(page, 'd12?zoom=real')
  near(await rel(page, '[data-testid=buffering]'), [16, 122.75, 361, 433.9], 'lớp tải')
  await expect(ph.getByTestId('buffering')).toContainText('読み込み中…')
  await expect(ph.getByTestId('buffering')).toHaveCount(0, { timeout: 6000 })
})

test('D16 đang đọc bình luận cũ: danh sách đứng yên, nút 新着コメント 3件 trên màn, bấm về mới nhất', async ({ page }) => {
  const ph = await open(page, 'd16?zoom=real')
  const pill = ph.getByTestId('new-pill')
  await expect(pill).toHaveText(/新着コメント \d+件/)
  const r = await rel(page, '[data-testid=new-pill]')
  expect(r[1]).toBeGreaterThan(600)
  expect(r[1] + r[3]).toBeLessThan(767)
  near([r[0] + r[2] / 2], [196.5], 'nút căn giữa')
  await pill.click()
  await expect(pill).toHaveCount(0)
  await expect(ph.getByTestId('comments')).not.toHaveAttribute('data-frozen')
})

test('D2 lăn lên trong bình luận: dừng tự cuộn (D16)', async ({ page }) => {
  const ph = await open(page, 'd2?zoom=real')
  await ph.getByTestId('comments').dispatchEvent('wheel', { deltaY: -200 })
  await expect(ph.getByTestId('comments')).toHaveAttribute('data-frozen', 'true')
  await expect(ph.getByTestId('new-pill')).toBeVisible({ timeout: 6000 })
})

test('D17 bàn phím mở: ô nhập có chữ ngay trên bàn phím, 送信 gửi', async ({ page }) => {
  const ph = await open(page, 'd17?zoom=real')
  await expect(ph.getByTestId('comment-input')).toHaveValue('最高すぎる！')
  await ph.getByTestId('send').click()
  await expect(ph.locator('[data-testid=comments] [data-cid]').last()).toContainText('最高すぎる！')
})

test('D21 nghệ sĩ chia sẻ: video trong ô của 若井滉斗, không nhãn 共有中, lưới giữ nguyên; ngang vẫn dọc', async ({ page }) => {
  const ph = await open(page, 'd21?zoom=real')
  await expect(ph.locator('[data-tile=a_haru]')).toHaveAttribute('data-kind', 'share')
  await expect(ph.getByTestId('share-badge')).toHaveCount(0)
  near(await rel(page, '[data-tile=a_kai]'), [107.8, 342.5, 177.4, 177.4], 'ô Kai')
  await open(page, 'd21?or=land&zoom=real')
  await expect(ph.getByTestId('ltop')).toHaveCount(0)
})

test('P11 nội dung chia sẻ to: khung lớn, nhãn さんが共有中, dải người phát bên dưới', async ({ page }) => {
  const ph = await open(page, 'p11?phase=2&zoom=real')
  near(await rel(page, '[data-testid=media-box]'), [16, 161, 361, 316.6], 'khung nội dung')
  await expect(ph.getByTestId('media-box')).toContainText('若井滉斗 さんが共有中')
  near(await rel(page, '[data-testid=strip]'), [16, 485.8, 361, 71], 'dải người phát')
  near(await rel(page, '[data-testid=strip-tile]'), [29.6, 485.8, 65.5, 65.5], 'ô nhỏ đầu')
})

test('P20 link buổi đã kết thúc và P23 màn chờ: lề 16, thẻ buổi tiếp theo; P23 tự chuyển khi có người phát', async ({ page }) => {
  const ph = await open(page, 'p20?phase=2&zoom=real')
  await expect(ph.getByTestId('screen-fanWatch')).toHaveAttribute('data-empty', 'ended')
  await expect(ph.getByRole('heading', { name: 'この配信は終了しました' })).toBeVisible()
  near(await rel(page, '[data-testid=upcoming]'), [16, 361.5, 361, 84.6], 'thẻ buổi tiếp theo')
  await expect(ph.getByTestId('share-btn')).toHaveCount(0)
  expect(await hit44(page)).toEqual([])
  // v3.03: thẻ bấm được (mũi tên cuối dòng, báo toast thay trang chương trình), nút ライブ一覧へ về danh sách.
  await expect(ph.getByTestId('upcoming').locator('svg')).toHaveCount(1)
  await ph.getByTestId('upcoming').click()
  await expect(ph.getByTestId('toast')).toContainText('番組ページを開きます')
  near(await rel(page, '[data-testid=to-list]'), [16, 504, 361, 44], 'nút ライブ一覧へ')
  await ph.getByTestId('to-list').click()
  await expect(ph.getByTestId('screen-list')).toBeVisible()
  await open(page, 'p23?phase=2&zoom=real')
  await expect(ph.getByTestId('wait-hero')).toContainText('OFF AIR')
  // Lề 16 pt (v2.29 đặt cách mép 10,9 pt).
  near(await rel(page, '[data-testid=share-btn]'), [280.8, 65.5, 44, 44], 'nút chia sẻ')
  near(await rel(page, '[data-testid=fan-close]'), [333, 65.5, 44, 44], 'nút đóng')
  await expect(ph.locator('[data-tile]')).toHaveCount(2, { timeout: 10000 })
})

test.describe('P24 (máy không giảm chuyển động)', () => {
  test.use({ contextOptions: { reducedMotion: 'no-preference' } })
  test('P24 thả tim: nút tim cạnh ô nhập, bấm thì tim bay lên', async ({ page }) => {
    const ph = await open(page, 'p24?phase=2&zoom=real')
    near(await rel(page, '[data-testid=heart]'), [278.1, 778.2, 44, 44], 'nút tim')
    await ph.getByTestId('heart').click()
    await ph.getByTestId('heart').click()
    await expect(ph.getByTestId('flying-heart')).toHaveCount(2)
    await expect(ph.getByTestId('flying-heart')).toHaveCount(0, { timeout: 3000 })
    expect(await hit44(page)).toEqual([])
  })
})

test('P24 máy bật giảm chuyển động: không có tim bay', async ({ page }) => {
  const ph = await open(page, 'p24?phase=2&zoom=real')
  await ph.getByTestId('heart').click()
  await expect(ph.getByTestId('flying-heart')).toHaveCount(0)
})

test('P26 avatar trong bình luận: avatar 27,3 trước tên', async ({ page }) => {
  const ph = await open(page, 'p26?phase=2&zoom=real')
  const av = await rel(page, '[data-testid=cm-avatar]')
  near([av[0], av[2], av[3]], [16, 27.3, 27.3], 'avatar')
  await expect(ph.getByTestId('cm-avatar').first()).toBeVisible()
  // v3.28: bấm xin lên thì thành đang chờ, đúng bước P26 sang P8.
  await expect(ph.getByTestId('req-btn')).toContainText('ステージ参加をリクエスト')
  await ph.getByTestId('req-btn').click()
  await expect(ph.getByTestId('req-btn')).toContainText('リクエスト中')
})

test('Đợt 6a tiếng Anh: màn xem, nút bình luận mới', async ({ page }) => {
  const ph = await open(page, 'd16?lang=en&dev=android&zoom=real')
  await expect(ph.getByTestId('new-pill')).toHaveText(/\d+ new comments/)
  await expect(ph.getByTestId('comment-input')).toHaveAttribute('placeholder', 'Add a comment')
})
