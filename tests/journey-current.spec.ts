// Phạm vi "App hiện tại" ở Toàn cảnh luồng (v3.29): ảnh chụp app đang chạy, tách khỏi phase 1 và phase 2.
import { existsSync, readdirSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { CASES } from '../src/cases/registry'
import { journeyOrder } from '../src/data/journey'
import { CURRENT, CURRENT_LANES } from '../src/data/journey-current'
import { TAP_RECTS } from '../src/data/journey-taps'
import { CW, layoutJourney, tapBox } from '../src/lib/journey-layout'

const VI = /[ăâđêôơưáàảãạắằẳẵặấầẩẫậéèẻẽẹếềểễệíìỉĩịóòỏõọốồổỗộớờởỡợúùủũụứừửữựýỳỷỹỵ]/i
const IDS = journeyOrder(CURRENT_LANES)

test('dữ liệu: 35 màn, mỗi màn một lần, đủ ảnh, không trùng mã với case, tiếng Nhật không lẫn tiếng Việt', () => {
  expect([...IDS].sort()).toEqual(Object.keys(CURRENT).sort())
  expect(new Set(IDS).size).toBe(35)
  for (const id of IDS) {
    expect(existsSync(`public/journey/current/${id}.jpg`), id).toBe(true)
    expect(CASES[id], id).toBeUndefined()
    expect([CURRENT[id].title.ja, ...CURRENT[id].summary.ja].filter((x) => VI.test(x))).toEqual([])
  }
  expect(readdirSync('public/journey/current')).toHaveLength(35)
})

test('dây từ nút trên thanh không đi qua nút khác của cùng màn', () => {
  const g = layoutJourney(CURRENT_LANES, new Set(), 'tree', TAP_RECTS.ja, 0)
  const icons = [203, 236.2, 270.4, 304.6, 338.8].map((x) => [x, 31, 33, 33, 0])
  // Dây phụ luôn chạm thân dây của nhánh, không hở đầu.
  const trunk = g.edges.find((e) => e.key === 'o3-opt:in')!.points.filter((p, i, a) => p[0] === a[i + 1]?.[0] || p[0] === a[i - 1]?.[0])
  for (const e of g.edges.filter((x) => x.key.startsWith('o3-opt:') && x.key.endsWith(':trunk'))) {
    const [x, y] = e.points[e.points.length - 1]
    const v = trunk.filter((p) => p[0] === x).map((p) => p[1])
    expect(y >= Math.min(...v) && y <= Math.max(...v), e.key).toBe(true)
  }
  for (const e of g.edges.filter((x) => ['o3-opt', 'o15-share'].includes(x.branch ?? ''))) {
    const n = g.nodes.find((x) => x.id === e.from)!
    e.points.slice(1).forEach((b, i) => {
      const a = e.points[i]
      for (const r of icons.map((x) => tapBox(x, n))) {
        const over = Math.min(Math.max(a[0], b[0]), r.x + r.w - 1) > Math.max(Math.min(a[0], b[0]), r.x + 1) && a[1] === b[1] && a[1] > r.y + 1 && a[1] < r.y + r.h - 1
        expect(over && r.x < n.x + CW - 30, `${e.key} đè nút ở ${r.x - n.x}`).toBe(false)
      }
    })
  }
})

test('chuyển phạm vi: App hiện tại hiện 35 màn, link ?phase=current mở lại đúng, về Phase 1 không còn màn O', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1000 })
  await page.goto('/journey?lang=en')
  await expect(page.getByTestId('j-ph0')).toHaveText('App hiện tại')
  await expect(page.locator('[data-testid=j-card][data-id=o1]')).toHaveCount(0)
  await page.getByTestId('j-ph0').click()
  await expect(page).toHaveURL(/phase=current/)
  await page.reload()
  await page.getByTestId('j-expand').click()
  await expect(page.getByTestId('j-card')).toHaveCount(35)
  await expect(page.locator('[data-testid=j-card][data-id=a1]')).toHaveCount(0)
  await expect(page.locator('[data-dot="o3.cam"]')).toHaveCount(1)
  await page.getByTestId('j-ph1').click()
  await expect(page).not.toHaveURL(/phase=/)
  await expect(page.locator('[data-testid=j-card][data-id=o1]')).toHaveCount(0)
  await expect(page.locator('[data-testid=j-card][data-id=a1]')).toHaveCount(1)
})

test('màn chi tiết của app hiện tại: có ảnh và mô tả, không có Chạy thử và Mở trong prototype; Trước / Sau chạy trong 35 màn', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1000 })
  await page.goto('/journey?detail=o1')
  const jd = page.getByTestId('jd')
  await expect(page.getByTestId('jd-img')).toHaveAttribute('src', '/journey/current/o1.jpg')
  await expect.poll(() => page.getByTestId('jd-img').evaluate((e: HTMLImageElement) => e.naturalWidth)).toBe(786)
  await expect(jd).toContainText('1 / 35')
  await expect(page.getByTestId('jd-live')).toHaveCount(0)
  await expect(page.getByTestId('jd-open')).toHaveCount(0)
  await page.getByTestId('jd-next').click()
  await expect(page).toHaveURL(/phase=current.*detail=o2/)
  expect((await jd.innerText()).split('\n').filter((l) => VI.test(l))).toEqual([])
})

test('日本語 không còn chữ tiếng Việt; bảng lệnh từ phase 1 bay được tới màn app hiện tại', async ({ page }) => {
  await page.goto('/journey')
  await expect(page.getByTestId('j-loader')).toHaveCount(0)
  await page.keyboard.press('Control+k')
  await expect(page.getByTestId('j-pal-input')).toBeFocused()
  await page.keyboard.type('O24')
  await expect(page.getByTestId('j-pal-item').first()).toHaveAttribute('data-key', 'o24')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/phase=current/)
  await expect(page.locator('[data-testid=j-card][data-id=o24]')).toBeInViewport()
  await page.getByTestId('j-expand').click()
  expect((await page.locator('body').innerText()).split('\n').filter((l) => VI.test(l))).toEqual([])
})
