// v3.02: trang trình bày trên điện thoại và máy tính bảng (cửa sổ hẹp, chạm thay chuột).
import { test, expect, devices, type Page } from '@playwright/test'

// Bỏ defaultBrowserType (không dùng được trong test.use của describe).
const strip = ({ defaultBrowserType, ...d }: (typeof devices)[string]) => (void defaultBrowserType, d)
const iphone = strip(devices['iPhone 13'])
const ipad = strip(devices['iPad (gen 7)'])

/** Vùng chính không cuộn ngang, máy (nếu có) nằm trọn trong bề ngang cửa sổ. */
async function noOverflow(page: Page) {
  const m = await page.evaluate(() => {
    const main = [...document.querySelectorAll('main')].find((e) => e.offsetParent !== null || e.getClientRects().length)!
    const ph = [...document.querySelectorAll('[data-testid=phwrap]')].find((e) => e.getClientRects().length)
    const r = ph?.getBoundingClientRect()
    return { sw: main.scrollWidth, cw: main.clientWidth, left: r?.left ?? 0, right: r?.right ?? 0, win: innerWidth }
  })
  expect(m.sw).toBeLessThanOrEqual(m.cw)
  expect(m.left).toBeGreaterThanOrEqual(0)
  expect(m.right).toBeLessThanOrEqual(m.win)
}

test.describe('điện thoại 390', () => {
  test.use(iphone)

  test('máy dọc vừa bề ngang (không kẹp 50%), máy ngang không tràn', async ({ page }) => {
    await page.goto('/case/a8')
    await page.locator('[data-testid=phone]:visible').waitFor()
    await noOverflow(page)
    const z = await page.locator('[data-testid=phwrap]:visible').evaluate((e) => parseFloat(getComputedStyle(e).zoom))
    expect(z).toBeGreaterThanOrEqual(0.7)
    await page.goto('/case/a8?or=land')
    await page.locator('[data-testid=phone]:visible').waitFor()
    await noOverflow(page)
  })

  test('F4: hai khung máy co theo bề ngang; nút 実寸 tắt ở trang tài liệu', async ({ page }) => {
    await page.goto('/case/f4')
    await page.locator('[data-testid=pair-frame]:visible').first().waitFor()
    await noOverflow(page)
    const box = await page.locator('[data-testid=pair-frame]:visible').first().boundingBox()
    expect(box!.width).toBeLessThanOrEqual(390)
    expect(box!.height / box!.width).toBeCloseTo(960 / 500, 1)
    await page.locator('[data-testid=view-menu]:visible').tap()
    await expect(page.getByTestId('view-pop').getByTestId('zoom-toggle')).toBeDisabled()
  })

  test('chạm: mở thanh bên, chọn case, thanh bên tự đóng', async ({ page }) => {
    await page.goto('/case/a1')
    await page.locator('[data-testid=phone]:visible').waitFor()
    const side = page.locator('[data-testid=sidebar]:visible')
    expect((await side.boundingBox())!.x).toBeLessThan(0)
    await page.locator('main:visible button').first().tap()
    await expect.poll(async () => (await side.boundingBox())!.x).toBe(0)
    await side.getByRole('link', { name: /A6/ }).tap()
    await expect(page).toHaveURL(/\/case\/a6/)
    await expect.poll(async () => (await page.locator('[data-testid=sidebar]:visible').boundingBox())!.x).toBeLessThan(0)
  })

  test('v3.03: thanh công cụ một hàng; menu 表示設定 đổi ngôn ngữ, máy, hướng', async ({ page }) => {
    await page.goto('/case/a8')
    await page.locator('[data-testid=phone]:visible').waitFor()
    const bar = (await page.locator('[data-testid=toolbar]:visible').boundingBox())!
    expect(bar.height).toBeLessThanOrEqual(40)
    expect(bar.x + bar.width).toBeLessThanOrEqual(390)
    await page.locator('[data-testid=view-menu]:visible').tap()
    const pop = page.getByTestId('view-pop')
    await pop.getByTestId('lang-en').tap()
    await expect(page).toHaveURL(/lang=en/)
    // Menu giữ mở sau mỗi lựa chọn để đổi tiếp nhiều thứ.
    await expect(page.getByTestId('view-pop')).toBeVisible()
    await page.getByTestId('view-pop').getByTestId('dev-android').tap()
    await expect(page).toHaveURL(/dev=android/)
    // Nút chụp và やり直す chỉ còn icon nhưng vẫn có tên.
    await expect(page.locator('[data-testid=shot-btn]:visible')).toHaveAccessibleName(/Chụp màn hình|スクリーンショット/)
    await expect(page.locator('[data-testid=reset]:visible')).toHaveAccessibleName(/Chạy lại|やり直す/)
  })
})

test.describe('máy tính bảng dọc', () => {
  test.use(ipad)

  test('a8 dọc, ngang và F4 không tràn', async ({ page }) => {
    for (const u of ['/case/a8', '/case/a8?or=land']) {
      await page.goto(u)
      await page.locator('[data-testid=phone]:visible').waitFor()
      await noOverflow(page)
    }
    await page.goto('/case/f4')
    await page.locator('[data-testid=pair-frame]:visible').first().waitFor()
    await noOverflow(page)
  })
})
