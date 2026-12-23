// Cách xếp nhánh và dây nối ở Toàn cảnh luồng (/compare/journey-lines): dây không đứt, không cắt nhau, không đè nhau.
import { expect, test } from '@playwright/test'
import { JOURNEY } from '../src/data/journey'
import { layoutJourney, type GEdge, type Graph, type Pt } from '../src/lib/journey-layout'

const VI = /[ăâđêôơưĂÂĐÊÔƠƯàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/
const ALL = JOURNEY.flatMap((l) => l.branches.map((b) => b.id))
const SETS: [string, string[]][] = [['mở hết', ALL], ['thu gọn', []], ['mở 2 nhánh', ['a2-opt', 'a8-share']], ...ALL.map((b): [string, string[]] => [b, [b]])]

type Seg = { a: Pt; b: Pt; key: string; from: string }
const segs = (e: GEdge): Seg[] => e.points.slice(1).map((p, i) => ({ a: e.points[i], b: p, key: e.key, from: e.from }))
/** Hai đoạn ngang/dọc chạm nhau (kể cả đè lên nhau); bỏ qua khi chỉ nối tiếp ở đầu mút. */
const meet = (s: Seg, t: Seg) => {
  const box = (q: Seg) => [Math.min(q.a[0], q.b[0]), Math.min(q.a[1], q.b[1]), Math.max(q.a[0], q.b[0]), Math.max(q.a[1], q.b[1])]
  const [x1, y1, x2, y2] = box(s)
  const [u1, v1, u2, v2] = box(t)
  const w = Math.min(x2, u2) - Math.max(x1, u1)
  const h = Math.min(y2, v2) - Math.max(y1, v1)
  if (w < 0 || h < 0) return false
  if (w > 0 || h > 0) return true
  const ends = [s.a, s.b].some((p) => [t.a, t.b].some((q) => p[0] === q[0] && p[1] === q[1]))
  return !ends
}
/** Mối nối của cây: nhánh tách khỏi thân của cùng màn gốc bằng góc cong, không phải hai dây đè nhau. */
const joint = (s: Seg, t: Seg) => s.from === t.from && [s, t].some((q) => q.key.endsWith(':trunk')) && [s, t].some((q) => q.key.endsWith(':in'))
const rects = (g: Graph) => [
  ...g.nodes.map((n) => ({ id: n.id, x: n.x, y: n.y, w: n.w, h: n.h })),
  ...g.chips.map((c) => ({ id: c.branch, x: c.x, y: c.y, w: 200, h: 32 })),
  ...g.boxes.map((b) => ({ id: b.id, x: b.x, y: b.y, w: b.w, h: b.h })),
]
const onEdge = (p: Pt, r: { x: number; y: number; w: number; h: number }) =>
  p[0] >= r.x && p[0] <= r.x + r.w && p[1] >= r.y && p[1] <= r.y + r.h && (p[0] === r.x || p[0] === r.x + r.w || p[1] === r.y || p[1] === r.y + r.h)

for (const mode of ['tree', 'rows'] as const)
  test(`cách xếp ${mode}: dây không cắt, không đè nhau, đầu dây luôn chạm màn, nút hoặc khung; khung không chồng`, () => {
    // Gom lỗi rồi kiểm một lần: gọi expect cho từng cặp (hàng trăm nghìn cặp) làm test chạy vài phút.
    const bad: string[] = []
    for (const [name, open] of SETS) {
      const g = layoutJourney(JOURNEY, new Set(open), mode)
      const all = g.edges.flatMap(segs)
      for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) if (all[i].key !== all[j].key && !joint(all[i], all[j]) && meet(all[i], all[j])) bad.push(`${name}: ${all[i].key} cắt ${all[j].key}`)

      const rs = rects(g)
      const starts = g.edges.map((e) => e.points[0])
      const ends = g.edges.map((e) => e.points[e.points.length - 1])
      const same = (p: Pt, q: Pt) => p[0] === q[0] && p[1] === q[1]
      for (const e of g.edges) {
        const s = e.points[0]
        const t = e.points[e.points.length - 1]
        if (!rs.some((r) => onEdge(s, r)) && !ends.some((p) => same(p, s))) bad.push(`${name}: đầu dây ${e.key} lơ lửng`)
        if (!rs.some((r) => onEdge(t, r)) && !starts.some((p) => same(p, t))) bad.push(`${name}: cuối dây ${e.key} lơ lửng`)
      }
      const boxOf = Object.fromEntries(g.nodes.map((n) => [n.id, n.branch]))
      for (let i = 0; i < rs.length; i++)
        for (let j = i + 1; j < rs.length; j++) {
          const [a, b] = [rs[i], rs[j]]
          if (boxOf[a.id] === b.id || boxOf[b.id] === a.id) continue
          if (a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h) bad.push(`${name}: ${a.id} chồng ${b.id}`)
        }
    }
    expect(bad).toEqual([])
  })

test('bản chính (A): bấm nút thì khung mở tại chỗ, rê chuột lên màn trong nhánh làm nổi dây từ màn gốc', async ({ page }) => {
  await page.goto('/journey')
  await expect(page.getByTestId('j-loader')).toHaveCount(0)
  await page.locator('[data-testid=j-chip][data-branch=a2-err]').click()
  await expect(page.locator('[data-testid=j-region][data-box=a2-err]')).toBeVisible()
  await expect(page.locator('[data-testid=j-region][data-box=a2-err] [data-testid=j-region-x]')).toBeFocused()
  await page.waitForTimeout(700)
  await page.locator('[data-testid=j-card][data-id=e5]').hover()
  // Nhánh a2-opt nối từ nút Camera và Set (v3.27), không còn dùng thân dây chung.
  for (const k of ['a2-err:trunk', 'a2-err:in']) await expect(page.locator(`path[data-edge="${k}"]`)).toHaveClass(/(^| )on( |$)/)
  await expect(page.locator('path[data-edge="a2-opt:in"]')).not.toHaveClass(/(^| )on( |$)/)
})

for (const mode of ['tree', 'rows'])
  test(`cách xếp ${mode}: mọi dây nhánh và đầu mũi tên cùng một màu, đỏ chỉ ở nút và khung lỗi (v3.14)`, async ({ page }) => {
    await page.goto(`/journey?layout=${mode}&open=all&phase=2`)
    await expect(page.getByTestId('j-region').first()).toBeVisible()
    const look = await page.$$eval('path[data-edge]', (els) => ({
      colors: [...new Set(els.filter((e) => e.getAttribute('stroke-width') !== '2').map((e) => getComputedStyle(e).stroke))],
      markers: [...new Set(els.map((e) => e.getAttribute('marker-end')).filter(Boolean))],
    }))
    expect(look.colors).toHaveLength(1)
    expect(look.markers).toEqual(['url(#jm)'])
    // Rê chuột rồi rời đi: dây trở lại cùng một kiểu, không đỏ lại.
    await expect(page.getByTestId('j-loader')).toHaveCount(0)
    await page.locator('[data-testid=j-card][data-id=a1]').hover()
    await page.mouse.move(2, 2)
    expect(await page.locator('path[marker-end="url(#jm-err)"]').count()).toBe(0)
  })

test('trang so sánh: 2 sơ đồ chạy thật (A đã chọn, B), đổi trạng thái và ngôn ngữ; chế độ 日本語 không còn tiếng Việt', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1000 })
  await page.goto('/compare/journey-lines')
  for (const o of ['cur', 'rows']) await expect(page.getByTestId(`cmp-opt-${o}`)).toBeVisible()
  expect(await page.locator('body').innerText()).not.toMatch(VI)
  const a = page.getByTestId('cmp-opt-cur').frameLocator('iframe')
  await expect(a.getByTestId('j-region').first()).toBeVisible()
  await expect(a.getByTestId('j-search')).toBeHidden()
  await page.getByTestId('cmp-case-none').click()
  await expect(a.getByTestId('j-chip').first()).toBeVisible()
  await expect(a.getByTestId('j-region')).toHaveCount(0)
  await page.getByText('English').click()
  await expect(page.getByTestId('cmp-frame').nth(1)).toHaveAttribute('src', /layout=rows/)
  await expect(page.getByTestId('cmp-frame').first()).toHaveAttribute('src', /lang=en/)
})
