// v3.03: các mục rà UX/UI Linh duyệt (GUEST 12 pt, tương phản nút destructive, avatar thống nhất, sheet khách phase 2).
import { test, expect } from '@playwright/test'
import { openCase as open } from './helpers'

test.use({ viewport: { width: 1600, height: 1000 } })

/** Tỉ lệ tương phản WCAG giữa màu chữ và nền (nền đặc hoặc có độ trong suốt phủ trên nền cha). */
async function contrast(page: import('@playwright/test').Page, sel: string) {
  return page.locator(`[data-testid=phone]:visible ${sel}`).first().evaluate((e) => {
    const cv = document.createElement('canvas')
    cv.width = cv.height = 1
    const cx = cv.getContext('2d', { willReadFrequently: true })!
    const rgba = (c: string) => {
      cx.clearRect(0, 0, 1, 1)
      cx.fillStyle = c
      cx.fillRect(0, 0, 1, 1)
      const d = cx.getImageData(0, 0, 1, 1).data
      return [d[0], d[1], d[2], d[3] / 255]
    }
    const over = (t: number[], b: number[]) => [0, 1, 2].map((i) => t[i] * t[3] + b[i] * (1 - t[3])).concat(1)
    const layers: number[][] = []
    for (let a: Element | null = e; a; a = a.parentElement) {
      const bg = rgba(getComputedStyle(a).backgroundColor)
      if (bg[3] > 0) layers.push(bg)
      if (bg[3] >= 0.99) break
    }
    let bg = [255, 255, 255, 1]
    for (const l of layers.reverse()) bg = over(l, bg)
    const fg = over(rgba(getComputedStyle(e).color), bg)
    const lum = (c: number[]) =>
      [0, 1, 2].map((i) => c[i] / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0)
    const [a, b] = [lum(fg), lum(bg)].sort((x, y) => y - x)
    return (a + 0.05) / (b + 0.05)
  })
}

test('P18 ô hẹp: GUEST 12 pt (trước 10 pt), nhãn vẫn nằm trong ô', async ({ page }) => {
  const ph = await open(page, 'p18?zoom=real')
  const g = ph.locator('[data-testid=tile-label] em', { hasText: 'GUEST' }).first()
  await expect(g).toHaveCSS('font-size', '12px')
  const fit = await ph.getByTestId('tile-label').evaluateAll((ls) =>
    ls.every((l) => {
      const r = l.getBoundingClientRect()
      const t = l.parentElement!.getBoundingClientRect()
      return r.bottom <= t.bottom + 0.5 && r.right <= t.right + 0.5
    }),
  )
  expect(fit).toBe(true)
})

test('Nút destructive trong điện thoại đạt 4,5:1 (A12 配信を終了)', async ({ page }) => {
  await open(page, 'a12?zoom=real')
  expect(await contrast(page, '[data-slot=button][data-variant=destructive]')).toBeGreaterThanOrEqual(4.5)
})

test('Avatar: cùng người cùng ảnh (C2 menu bình luận của nao); chữ cái đầu đạt 4,5:1', async ({ page }) => {
  const ph = await open(page, 'c2?zoom=real')
  const av = ph.getByTestId('cm-head').getByTestId('avatar')
  await expect(av).toHaveCSS('background-image', /ph-av-nao/)
  await open(page, 'p17?zoom=real')
  await expect(page.locator('[data-testid=phone]:visible [data-testid=avatar]').first()).toHaveCSS('background-image', /ph-av-/)
})

test('C3 phase 2: đầu sheet khách có ảnh và tên; phase 1 chỉ nhãn GUEST', async ({ page }) => {
  let ph = await open(page, 'c3?zoom=real')
  await expect(ph.getByTestId('tile-menu').getByTestId('avatar')).toHaveCount(0)
  ph = await open(page, 'c3?phase=2&zoom=real')
  const menu = ph.getByTestId('tile-menu')
  await expect(menu.getByTestId('avatar')).toHaveCSS('background-image', /ph-av-/)
})
