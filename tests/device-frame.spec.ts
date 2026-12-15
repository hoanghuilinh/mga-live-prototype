// Khung máy phải trùng số đo của v2.29 (đo bằng Playwright trên legacy, lưu ở tests/legacy-geometry.json).
import { test, expect, type Page } from '@playwright/test'
import ref from './legacy-geometry.json'

type Box = [number, number, number, number]
const TOL = 0.6

async function measure(page: Page) {
  await page.locator('[data-testid=device]:visible').waitFor()
  return page.evaluate(() => {
    const vis = (s: string) => [...document.querySelectorAll(s)].find((e) => (e as HTMLElement).offsetParent !== null) ?? null
    const dev = vis('[data-testid=device]')!
    const o = dev.getBoundingClientRect()
    const rel = (e: Element | null): number[] | null => {
      if (!e) return null
      const r = e.getBoundingClientRect()
      return [r.x - o.x, r.y - o.y, r.width, r.height]
    }
    const phone = dev.querySelector('[data-testid=phone]')!
    const sb = dev.querySelector('[data-testid=status-bar]')
    return {
      dev: [o.width, o.height],
      phone: rel(phone),
      radius: parseFloat(getComputedStyle(phone).borderTopLeftRadius),
      osbar: rel(sb),
      osFont: sb ? parseFloat(getComputedStyle(sb).fontSize) : null,
      tm: rel(sb?.querySelector('span') ?? null),
      ics: sb ? [...sb.querySelectorAll('svg')].map(rel) : [],
      hind: rel(dev.querySelector('[data-testid=home-indicator]')),
    }
  })
}

const close = (a: number[] | null, b: number[] | null, what: string) => {
  expect(a === null, `${what} có/không`).toBe(b === null)
  if (!a || !b) return
  a.forEach((v, i) => expect(Math.abs(v - b[i]), `${what}[${i}] ${v} so với ${b[i]}`).toBeLessThanOrEqual(TOL))
}

for (const dev of ['ios', 'android'] as const) {
  for (const or of ['port', 'land'] as const) {
    test(`khung ${dev} ${or} trùng v2.29`, async ({ page }) => {
      await page.setViewportSize({ width: 1600, height: 1100 })
      await page.goto(`/case/a8?dev=${dev}&or=${or}&zoom=real`)
      const r = ref[`${dev}-${or}` as keyof typeof ref]
      const m = await measure(page)
      close(m.dev, [r.dev[2], r.dev[3]], 'khung')
      close(m.phone, r.phone as Box, 'màn')
      expect(Math.abs(m.radius - parseFloat(r.phoneRadius))).toBeLessThanOrEqual(TOL)
      close(m.osbar, r.osbar as Box | null, 'thanh trạng thái')
      if (r.osFont) expect(Math.abs((m.osFont ?? 0) - parseFloat(r.osFont))).toBeLessThanOrEqual(0.05)
      close(m.hind, r.hind as Box, 'thanh home')
      expect(m.ics.length).toBe(r.ics.length)
      m.ics.forEach((b, i) => close(b && [b[2], b[3]], [r.ics[i][2], r.ics[i][3]], `icon ${i}`))
      // Màn 393 pt bề ngang khi dọc (DevTools đo đúng 393 px).
      if (or === 'port') expect(Math.round(m.phone![2])).toBe(393)
    })
  }
}

test('vừa màn: thu nhỏ bằng zoom, kích thước đo được vẫn là thật', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 })
  await page.goto('/case/a1')
  await page.locator('[data-testid=device]:visible').waitFor()
  const pct = Number((await page.getByTestId('zoom-pct').innerText()).replace('%', ''))
  expect(pct).toBeLessThan(100)
  expect(pct).toBeGreaterThanOrEqual(50)
  const w = await page.getByTestId('phone').evaluate((e) => (e as HTMLElement).offsetWidth)
  expect(w).toBe(393)
  // Cả khung nằm trọn trong cửa sổ.
  const box = await page.getByTestId('device').boundingBox()
  expect(box!.y + box!.height).toBeLessThanOrEqual(720)
})
