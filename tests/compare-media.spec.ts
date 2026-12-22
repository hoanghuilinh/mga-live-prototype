// Trang so sánh /compare/media-controls (Linh gửi ảnh 22/12: ふた絵 và chia sẻ "đều là chia sẻ nhưng bất đồng bộ").
// Phương án M1 (A, đề xuất) và M2 (B) chỉ bật bằng ?opt=; bản chính không đổi tới khi Linh chọn.
import { test, expect, type Page } from '@playwright/test'

test.use({ viewport: { width: 500, height: 960 } })

const VI = /[ăâđêôơưĂÂĐÊÔƠƯàảãáạằẳẵắặầẩẫấậèẻẽéẹềểễếệìỉĩíịòỏõóọồổỗốộờởỡớợùủũúụừửữứựỳỷỹýỵ]/

const menuItems = (p: Page, id: string) => p.getByTestId(id).locator('button[data-testid]').evaluateAll((els) => els.map((e) => e.getAttribute('data-testid')))

for (const opt of ['M1', 'M2']) {
  test(`phương án ${opt}: viên, nhãn trên ô và menu của ふた絵 (A6) và chia sẻ (A19) cùng một kiểu`, async ({ page }) => {
    await page.goto(`/embed/a6?opt=${opt}`)
    const coverPill = page.getByTestId('cover-pill')
    await expect(coverPill.getByTestId('pill-thumb')).toBeVisible()
    const cBadge = await page.getByTestId('cover-badge').evaluate((e) => ({ cls: e.className, r: e.getBoundingClientRect().top - e.parentElement!.getBoundingClientRect().top }))
    // Viên cao 44, ảnh nhỏ tròn cách mép trái và trên bằng nhau (góc đồng tâm).
    const geo = await coverPill.evaluate((b) => {
      const r = b.getBoundingClientRect(), t = b.querySelector('[data-testid=pill-thumb]')!.getBoundingClientRect()
      return { h: r.height, left: t.left - r.left, top: t.top - r.top, w: t.width }
    })
    expect(geo.h).toBe(44)
    expect(geo.left).toBeCloseTo(geo.top, 0)
    expect(22 - geo.left).toBeCloseTo(geo.w / 2, 0)
    await coverPill.click()
    expect(await menuItems(page, 'cover-menu')).toEqual(['cover-change', 'cover-to-camera'])
    await expect(page.getByTestId('cover-menu')).toContainText('ふた絵を配信中')
    await expect(page.getByTestId('cover-menu')).not.toContainText('映像')
    const coverStopRed = await page.getByTestId('cover-to-camera').evaluate((e) => e.classList.contains('text-destructive'))

    await page.goto(`/embed/a19?opt=${opt}`)
    await expect(page.getByTestId('share-pill').getByTestId('pill-thumb')).toBeVisible()
    const sBadge = await page.getByTestId('share-badge').first().evaluate((e) => ({ cls: e.className, r: e.getBoundingClientRect().top - e.parentElement!.getBoundingClientRect().top }))
    expect(sBadge).toEqual(cBadge)
    await page.getByTestId('share-pill').click()
    expect(await menuItems(page, 'share-menu')).toEqual(['share-change', 'share-stop'])
    const shareStopRed = await page.getByTestId('share-stop').evaluate((e) => e.classList.contains('text-destructive'))
    expect(shareStopRed).toBe(coverStopRed)
    expect(shareStopRed).toBe(opt === 'M1')
  })
}

test('phương án M1: ふた絵を停止 đếm 3, 2, 1 rồi sang camera', async ({ page }) => {
  await page.goto('/embed/a6?opt=M1')
  await page.getByTestId('cover-pill').click()
  await page.getByTestId('cover-to-camera').click()
  await expect(page.getByTestId('countdown')).toBeVisible()
  await expect(page.getByTestId('cover-pill')).toHaveCount(0, { timeout: 6000 })
  await expect(page.getByTestId('media-btn')).toBeVisible()
})

test('bản chính (không opt) giữ nguyên tới khi Linh chọn', async ({ page }) => {
  await page.goto('/embed/a6')
  await expect(page.getByTestId('cover-pill').getByTestId('pill-thumb')).toHaveCount(0)
  await expect(page.getByTestId('cover-badge')).toHaveCount(0)
})

test('trang so sánh media-controls: 3 máy, đổi case; 日本語 không còn tiếng Việt', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1000 })
  await page.goto('/compare/media-controls')
  for (const k of ['cur', 'M1', 'M2']) await expect(page.getByTestId(`cmp-opt-${k}`)).toBeVisible()
  await page.getByTestId('cmp-case-a19').click()
  await expect(page.locator('iframe[src*="/embed/a19"]')).toHaveCount(3)
  const text = await page.locator('body').innerText()
  expect(text.split('\n').filter((l) => VI.test(l))).toEqual([])
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(1600)
})
