// v3.11 (Linh gửi ảnh): chế độ English, chữ tiếng Việt (nhãn luồng, cách thử, ghi chú) phải gọi nút bằng tên English
// như trên màn app ("Bấm Go Live"), không phải tên tiếng Nhật ("Bấm 配信を開始する"). Chữ được viết từ thời app chỉ có
// tiếng Nhật; bảng đổi ở src/data/ui-glossary.ts, áp trong memberNames và trang tài liệu.
import { readFileSync } from 'node:fs'
import { test, expect } from '@playwright/test'
import { CASES } from '../src/cases/registry'
import { JOURNEY } from '../src/data/journey'
import { DECISIONS } from '../src/data/decisions'
import { enUi, KEEP_JA } from '../src/data/ui-glossary'

const JA = /[\u3040-\u30ff\u4e00-\u9fff]/
// Nút đổi ngôn ngữ ghi tên ngôn ngữ bằng chính ngôn ngữ đó, không phải tên nút của app.
const strip = (s: string) => [...KEEP_JA, '日本語'].reduce((a, k) => a.split(k).join(''), s)

test('dữ liệu: mọi chữ tiếng Việt sau khi đổi không còn chữ Nhật (case, luồng, quyết định, tài liệu)', () => {
  const vi: string[] = []
  for (const c of Object.values(CASES)) {
    vi.push(c.title.vi, ...(c.try ? [c.try.vi] : []), ...c.timeline.map((t) => t.vi), ...c.notes.map((n) => n.vi), ...(c.summary?.vi ?? []))
  }
  const walk = (x: unknown): void => {
    if (Array.isArray(x)) x.forEach(walk)
    else if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) {
        if (k === 'vi' && typeof v === 'string') vi.push(v)
        else walk(v)
      }
  }
  walk(JOURNEY)
  walk(DECISIONS)
  for (const m of readFileSync('src/components/shell/DocPages.tsx', 'utf8').matchAll(/J\(lang, '((?:[^'\\]|\\.)*)'/g)) vi.push(m[1])
  expect(vi.length).toBeGreaterThan(500)
  expect(vi.map((v) => strip(enUi(v))).filter((v) => JA.test(v))).toEqual([])
  expect(enUi('Bấm 配信を開始する')).toBe('Bấm Go Live')
  expect(enUi('“3人が出演中”, “あと1人”')).toBe('“3 on stage”, “1 spot left”')
})

test('/journey English: nhãn luồng và màn chi tiết gọi nút bằng tên English (Linh gửi ảnh: Bấm Go Live)', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1000 })
  await page.goto('/journey?lang=en&phase=2')
  await page.getByTestId('j-expand').click()
  const text = await page.locator('body').innerText()
  expect(text).toContain('Bấm Go Live')
  expect(text.split('\n').filter((l) => JA.test(strip(l)))).toEqual([])
  await page.locator('[data-testid=j-card][data-id=a2]').click()
  const dt = await page.getByTestId('jd').innerText()
  expect(dt.split('\n').filter((l) => JA.test(strip(l)))).toEqual([])
})

test('ghi chú case English: không còn tên nút tiếng Nhật (A2, A6, D16, P22)', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1000 })
  for (const id of ['a2', 'a6', 'd16', 'p22']) {
    await page.goto(`/case/${id}?lang=en&notes=1&phase=${id.startsWith('p') ? 2 : 1}`)
    const t = await page.getByTestId('notes').innerText()
    expect(t.split('\n').filter((l) => JA.test(strip(l))), id).toEqual([])
  }
})
