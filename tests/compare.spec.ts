// Trang so sánh /compare/standby-golive: Linh chọn A (v3.06, là bản chính, không opt); B còn giữ để đối chiếu (?opt=B).
import { test, expect, type Page } from '@playwright/test'

test.use({ viewport: { width: 500, height: 960 } })

const VI = /[ăâđêôơưĂÂĐÊÔƠƯàảãáạằẳẵắặầẩẫấậèẻẽéẹềểễếệìỉĩíịòỏõóọồổỗốộờởỡớợùủũúụừửữứựỳỷỹýỵ]/

async function pickAndStream(p: Page, opt: string) {
  await p.goto(`/embed/a4${opt ? `?opt=${opt}` : ''}`)
  await p.getByRole('button', { name: 'カメラロールから写真・動画を選択' }).click()
  await p.getByTestId('media-item').first().click()
  await expect(p.getByTestId('cover-set')).toBeVisible()
  await p.getByTestId('prep-sheet').getByRole('button', { name: '配信する' }).click()
}

for (const opt of ['', 'B'])
  test(`phương án ${opt || 'A (bản chính)'}: 配信する đếm 3, 2, 1 rồi vào màn live thường (có bình luận, ô nhập), không còn nút 配信を開始する`, async ({ page }) => {
    await pickAndStream(page, opt)
    await expect(page.getByTestId('countdown')).toContainText('LIVE配信を開始します')
    await expect(page.getByTestId('screen-live')).toBeVisible({ timeout: 6000 })
    await expect(page.getByTestId('countdown')).toHaveCount(0)
    await expect(page.getByTestId('to-camera')).toHaveCount(0)
    await expect(page.getByTestId('comment-input').or(page.getByRole('textbox')).first()).toBeVisible()
    await expect(page.getByTestId('stage-chip')).toBeVisible()
  })

test('phương án B: nút camera (tắt) chuyển sang camera sau 3, 2, 1', async ({ page }) => {
  await page.goto('/embed/a6?opt=B')
  await expect(page.getByTestId('cover-chip')).toBeVisible()
  await page.getByTestId('cam-switch').click()
  await expect(page.getByTestId('countdown')).toBeVisible()
  await expect(page.getByTestId('cam-switch')).toHaveCount(0, { timeout: 6000 })
  await expect(page.getByTestId('cover-chip')).toHaveCount(0)
})

test('trang so sánh: 2 máy (A đã chọn, B), đổi case và ngôn ngữ; chế độ 日本語 không còn tiếng Việt', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1000 })
  await page.goto('/compare/standby-golive')
  await expect(page.getByTestId('cmp-frame')).toHaveCount(2)
  await expect(page.getByTestId('cmp-frame').nth(1)).toHaveAttribute('src', '/embed/a4?opt=B')
  expect(await page.locator('body').innerText()).not.toMatch(VI)
  await page.getByTestId('cmp-case-a6').click()
  await expect(page.getByTestId('cmp-frame').nth(1)).toHaveAttribute('src', '/embed/a6?opt=B')
  await page.getByRole('radio', { name: 'English' }).or(page.getByRole('button', { name: 'English' })).first().click()
  await expect(page.getByTestId('cmp-frame').first()).toHaveAttribute('src', '/embed/a6?lang=en')
  await expect(page).toHaveURL(/case=a6&lang=en/)
})
