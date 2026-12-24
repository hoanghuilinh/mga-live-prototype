// Dây nối từ đúng phần tử ở Toàn cảnh luồng (/journey, bản chính từ v3.27; cách cũ ?wires=edge, /compare/journey-wires).
import { expect, test } from '@playwright/test'
import { JOURNEY } from '../src/data/journey'
import { CURRENT_LANES, CURRENT_RECTS } from '../src/data/journey-current'
import { TAP_BRANCH, TAP_EDGE, TAP_RECTS, TAP_STATE } from '../src/data/journey-taps'
import { layoutJourney, RING, tapBox, type Pt } from '../src/lib/journey-layout'
import { measure, TAPS } from '../scripts/journey-taps.mjs'
import { openCase } from '../scripts/phone-open.mjs'

const VI = /[ăâđêôơưáàảãạắằẳẵặấầẩẫậéèẻẽẹếềểễệíìỉĩịóòỏõọốồổỗộớờởỡợúùủũụứừửữựýỳỷỹỵ]/i
const EVERY = [...JOURNEY, ...CURRENT_LANES]
const NOW = new Set(CURRENT_LANES.flatMap((l) => l.branches.map((b) => b.id)))
const ALL = new Set(JOURNEY.flatMap((l) => l.branches.map((b) => b.id)))

test('dữ liệu: mọi dây và nhánh khai báo đều có thật, phần tử thuộc đúng màn nguồn', () => {
  const g = layoutJourney(EVERY, new Set([...ALL, ...NOW]), 'tree', TAP_RECTS.ja)
  for (const [key, t] of Object.entries(TAP_EDGE)) {
    const e = g.edges.find((x) => x.key === key)
    expect(e?.tap, key).toBe(t.el)
    const n = g.nodes.find((x) => x.id === e!.from)!
    expect(t.el.split('.')[0], key).toBe(n.go ?? n.id)
  }
  const branches = EVERY.flatMap((l) => l.branches)
  for (const [id, t] of Object.entries(TAP_BRANCH)) for (const el of t.els) expect(branches.find((b) => b.id === id)?.from).toBe(el.split('.')[0])
  for (const [id, t] of Object.entries(TAP_STATE)) {
    const b = branches.find((x) => x.chains.some((c) => c.nodes[0].id === id))
    expect(b?.from, id).toBe(t.el.split('.')[0])
  }
  for (const l of ['ja', 'en'] as const) expect(Object.keys(TAP_RECTS[l]).sort()).toEqual([...Object.keys(TAPS), ...Object.keys(CURRENT_RECTS)].sort())
})

// Chỗ duy nhất: nút 配信する (app hiện tại: SEND PUSH) nằm dưới các nút tuỳ chọn; hai dây đi vuông góc qua nhau.
const CROSS = ['a2-opt:in x a2>a8']
const CROSS_NOW = ['o3-opt:in x o3>o4']

for (const lang of ['ja', 'en'] as const)
  test(`dây bắt đầu ngay mép khoanh của phần tử, không cắt nhau (${lang})`, () => {
    for (const [lanes, open, cross] of [
      [JOURNEY, new Set<string>(), CROSS],
      [JOURNEY, ALL, CROSS],
      [CURRENT_LANES, new Set<string>(), CROSS_NOW],
      [CURRENT_LANES, NOW, CROSS_NOW],
    ] as const) {
      const g = layoutJourney(lanes, open, 'tree', TAP_RECTS[lang])
      for (const e of g.edges.filter((x) => x.tap)) {
        const b = tapBox(TAP_RECTS[lang][e.tap!], g.nodes.find((n) => n.id === e.from)!)
        const [x, y] = e.points[0]
        const d = Math.hypot(Math.max(b.x - x, 0, x - b.x - b.w), Math.max(b.y - y, 0, y - b.y - b.h))
        expect(d, e.key).toBeCloseTo(RING, 1)
      }
      const segs = g.edges.flatMap((e) => e.points.slice(1).map((p, i) => ({ key: e.key, a: e.points[i] as Pt, b: p })))
      const hits = new Set<string>()
      for (const h of segs.filter((s) => s.a[1] === s.b[1]))
        for (const v of segs.filter((s) => s.a[0] === s.b[0] && s.key !== h.key)) {
          const [x1, x2] = [Math.min(h.a[0], h.b[0]), Math.max(h.a[0], h.b[0])]
          const [y1, y2] = [Math.min(v.a[1], v.b[1]), Math.max(v.a[1], v.b[1])]
          if (v.a[0] > x1 + 0.5 && v.a[0] < x2 - 0.5 && h.a[1] > y1 + 0.5 && h.a[1] < y2 - 0.5) hits.add([h.key, v.key].sort().join(' x '))
        }
      expect([...hits]).toEqual(cross)
    }
  })

test('vị trí đã lưu khớp app chạy thật (mẫu các phần tử dễ nhầm)', async ({ browser, baseURL }) => {
  test.setTimeout(90_000)
  await Promise.all(
    ['a8.end', 'a12.ok', 'a17.item', 'b1.go'].map(async (key) => {
      const ph = await openCase(browser, baseURL!, 'en', key.split('.')[0], 1)
      const now = await measure(ph, 'en', key)
      now.forEach((v: number, i: number) => expect(Math.abs(v - TAP_RECTS.en[key][i]), `${key}[${i}]`).toBeLessThanOrEqual(1))
      await ph.page().context().close()
    }),
  )
})

test('cách cũ (wires=edge): dây từ cạnh màn; bản chính bật khoanh: rê chuột làm nổi phần tử mở ra màn, link giữ lựa chọn', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1000 })
  await page.goto('/journey?wires=edge&lang=en')
  await expect(page.getByTestId('j-loader')).toHaveCount(0)
  await expect(page.locator('[data-ring]')).toHaveCount(0)
  await expect(page.locator('path[data-tap]')).toHaveCount(0)
  await page.goto('/journey?ring=1&lang=en&open=a2-err')
  await expect(page.getByTestId('j-loader')).toHaveCount(0)
  await expect(page.locator('path[data-edge="a8>a12"]')).toHaveAttribute('data-tap', 'a8.end')
  await page.locator('[data-testid=j-card][data-id=e5]').hover()
  await expect(page.locator('[data-ring="a2.set"]')).toHaveClass(/(^| )on( |$)/)
  await expect(page.locator('[data-ring="a2.cam"]')).not.toHaveClass(/(^| )on( |$)/)
  await expect(page).toHaveURL(/ring=1/)
  // Khoanh không chặn bấm: bấm vào đúng chỗ khoanh vẫn mở màn chi tiết.
  const b = (await page.locator('[data-ring="a2.go"]').boundingBox())!
  await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2)
  await expect(page).toHaveURL(/ring=1.*detail=a2/)
})

test('mặc định ẩn khoanh (v3.27, Linh chọn): không có viền, dây chạm sát phần tử và có chấm đầu dây, link giữ lựa chọn, bật lại được', async ({ page }) => {
  for (const lang of ['ja', 'en'] as const) {
    const g = layoutJourney(JOURNEY, ALL, 'tree', TAP_RECTS[lang], 0)
    for (const e of g.edges.filter((x) => x.tap)) {
      const b = tapBox(TAP_RECTS[lang][e.tap!], g.nodes.find((n) => n.id === e.from)!)
      const [x, y] = e.points[0]
      expect(Math.hypot(Math.max(b.x - x, 0, x - b.x - b.w), Math.max(b.y - y, 0, y - b.y - b.h)), e.key).toBeCloseTo(0, 1)
    }
  }
  await page.setViewportSize({ width: 1600, height: 1000 })
  await page.goto('/journey?lang=en&open=a2-err')
  await expect(page.getByTestId('j-loader')).toHaveCount(0)
  await expect(page.locator('[data-ring]')).toHaveCount(0)
  await expect(page.locator('[data-dot="a8.end"]')).toHaveCount(1)
  await page.locator('[data-testid=j-card][data-id=e5]').hover()
  await expect(page.locator('[data-ring]')).toHaveCount(0)
  await page.getByTestId('j-ring').click()
  await expect(page.locator('[data-ring]').first()).toBeAttached()
  await expect(page.locator('[data-dot]')).toHaveCount(0)
  await expect(page).toHaveURL(/ring=1/)
  await page.reload()
  await expect(page.getByTestId('j-ring')).toHaveText('Ẩn khoanh')
  await page.getByTestId('j-ring').click()
  await expect(page.locator('[data-ring]')).toHaveCount(0)
  await expect(page).not.toHaveURL(/ring=/)
  await page.goto('/journey?wires=edge')
  await expect(page.getByTestId('j-ring')).toHaveCount(0)
})

test('trang so sánh: B và A chạy thật; chế độ 日本語 không có tiếng Việt', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1000 })
  await page.goto('/compare/journey-wires')
  for (const o of ['cur', 'edge']) await expect(page.getByTestId(`cmp-opt-${o}`)).toBeVisible()
  expect(await page.locator('body').innerText()).not.toMatch(VI)
  const f = page.getByTestId('cmp-opt-cur').frameLocator('iframe')
  await expect(f.locator('[data-dot]').first()).toBeAttached()
  await page.goto('/journey?ring=1&phase=2&open=all')
  await expect(page.locator('[data-ring]').first()).toBeAttached()
  expect(await page.getByTestId('j-world').innerText()).not.toMatch(VI)
  expect(await page.getByTestId('j-help').innerText()).not.toMatch(VI)
})
