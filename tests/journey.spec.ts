// v3.04: trang Toàn cảnh luồng (/journey): canvas mọi màn, nhánh, tìm, màn chi tiết chạy thật, JA không còn tiếng Việt.
import { existsSync } from 'node:fs'
import { test, expect } from '@playwright/test'
import { CASES } from '../src/cases/registry'
import { JOURNEY, journeyOrder } from '../src/data/journey'

test.use({ viewport: { width: 1600, height: 1000 } })

const VI = /[ăâđêôơưĂÂĐÊÔƠƯàảãáạằẳẵắặầẩẫấậèẻẽéẹềểễếệìỉĩíịòỏõóọồổỗốộờởỡớợùủũúụừửữứựỳỷỹýỵ]/
const SCREENS = Object.keys(CASES).filter((id) => !CASES[id].doc)
const P1 = journeyOrder(JOURNEY.filter((l) => l.phase === 1))

test('dữ liệu: mỗi màn (77 case) có đúng một chỗ trên sơ đồ, có đủ ảnh JA và EN', () => {
  const all = journeyOrder()
  expect(all.length).toBe(new Set(all).size)
  expect([...all].sort()).toEqual([...SCREENS].sort())
  for (const lang of ['ja', 'en']) for (const id of all) expect(existsSync(`public/journey/${lang}/${id}.webp`), `${lang}/${id}`).toBe(true)
})

test('mặc định: phase 1, nhánh thu gọn, mở hết nhánh hiện đủ màn phase 1, phase 1 + 2 hiện đủ 77', async ({ page }) => {
  await page.goto('/journey')
  await expect(page.getByTestId('j-lane')).toHaveCount(3)
  await expect(page.getByTestId('j-card')).toHaveCount(11)
  await page.getByTestId('j-expand').click()
  await expect(page.getByTestId('j-card')).toHaveCount(P1.length)
  await page.getByTestId('j-ph2').click()
  await expect(page).toHaveURL(/phase=2/)
  await expect(page.getByTestId('j-lane')).toHaveCount(5)
  await page.getByTestId('j-expand').click() // phase 2 thêm nhánh mới: bấm lại để mở hết
  await expect(page.getByTestId('j-card')).toHaveCount(SCREENS.length)
})

test('nhánh: bấm nút dưới màn để mở, bấm lại để thu gọn', async ({ page }) => {
  await page.goto('/journey')
  const chip = page.locator('[data-testid=j-chip][data-branch=a8-share]')
  await chip.click()
  await expect(chip).toHaveAttribute('aria-expanded', 'true')
  await expect(page.locator('[data-testid=j-card][data-id=a17]')).toBeVisible()
  await chip.click()
  await expect(page.locator('[data-testid=j-card][data-id=a17]')).toHaveCount(0)
})

test('màn chi tiết: máy chạy thật, trước/sau, Esc đóng, link giữ trạng thái', async ({ page }) => {
  await page.goto('/journey?lang=en')
  await page.getByTestId('j-help-ok').click()
  await page.locator('[data-testid=j-card][data-id=a8]').click()
  await expect(page).toHaveURL(/detail=a8/)
  const d = page.getByTestId('jd')
  await expect(d.getByRole('dialog')).toBeVisible()
  await expect(page.getByTestId('jd-frame')).toHaveAttribute('src', '/embed/a8?lang=en')
  await expect(page.frameLocator('[data-testid=jd-frame]').locator('[data-testid=phone]')).toBeVisible()
  await page.getByTestId('jd-next').click()
  await expect(page).toHaveURL(/detail=a12/)
  await expect(page.getByTestId('jd-open')).toHaveAttribute('href', '/case/a12?lang=en')
  await expect(page.frameLocator('[data-testid=jd-frame]').locator('[data-testid=phone]')).toBeVisible()
  await page.waitForTimeout(400)
  await page.keyboard.press('ArrowLeft')
  await expect(page).toHaveURL(/detail=a8/)
  await page.keyboard.press('Escape')
  await expect(d).toHaveCount(0)
  await expect(page).not.toHaveURL(/detail=/)
})

test('link ?detail= mở thẳng màn chi tiết; màn phase 2 chạy ở phase 2', async ({ page }) => {
  await page.goto('/journey?detail=p26')
  await expect(page.getByTestId('jd-frame')).toHaveAttribute('src', '/embed/p26?lang=ja&phase=2')
  await page.getByTestId('jd-close').click()
  await expect(page.getByTestId('jd')).toHaveCount(0)
})

test('tìm: gõ mã màn, Enter mở nhánh, bật phase 2 nếu cần và bay tới màn', async ({ page }) => {
  await page.goto('/journey')
  await page.getByTestId('j-help-ok').click()
  await page.keyboard.press('/')
  await expect(page.getByTestId('j-search')).toBeFocused()
  await page.keyboard.type('p17')
  await expect(page.getByTestId('j-result')).toHaveCount(1)
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/phase=2/)
  const card = page.locator('[data-testid=j-card][data-id=p17]')
  await expect(card).toBeVisible()
  await page.waitForTimeout(500)
  const b = (await card.boundingBox())!
  const v = (await page.getByTestId('j-canvas').boundingBox())!
  // Màn nằm trọn trong khung nhìn.
  expect(b.x).toBeGreaterThanOrEqual(v.x)
  expect(b.x + b.width).toBeLessThanOrEqual(v.x + v.width)
  expect(b.y + b.height).toBeLessThanOrEqual(v.y + v.height)
})

test('ô chữ "về danh sách" bay tới màn đích; nút phóng to, thu nhỏ đổi tỉ lệ', async ({ page }) => {
  await page.goto('/journey')
  await page.getByTestId('j-help-ok').click()
  const pct = page.getByTestId('j-pct')
  const before = await pct.textContent()
  await page.getByTestId('j-zin').click()
  await expect(pct).not.toHaveText(before!)
  await page.getByTestId('j-zout').click()
  await page.getByTestId('j-zout').click()
  await page.keyboard.press('1')
  await expect(pct).toHaveText('100%')
  await page.getByTestId('j-text').filter({ hasText: 'D1' }).getByRole('button').click()
  await page.waitForTimeout(500)
  const b = (await page.locator('[data-testid=j-card][data-id=d1]').boundingBox())!
  expect(b.x).toBeGreaterThan(0)
  expect(b.x + b.width).toBeLessThan(1600)
})

test('kéo canvas di chuyển sơ đồ, kéo không mở màn chi tiết', async ({ page }) => {
  await page.goto('/journey')
  await page.getByTestId('j-help-ok').click()
  const card = page.locator('[data-testid=j-card][data-id=a2]')
  const b0 = (await card.boundingBox())!
  await page.mouse.move(b0.x + 50, b0.y + 150)
  await page.mouse.down()
  await page.mouse.move(b0.x - 150, b0.y + 50, { steps: 8 })
  await page.mouse.up()
  const b1 = (await card.boundingBox())!
  expect(Math.round(b0.x - b1.x)).toBe(200)
  await expect(page.getByTestId('jd')).toHaveCount(0)
})

test('chế độ 日本語 không còn chữ tiếng Việt (mở hết nhánh, phase 1 + 2, màn chi tiết)', async ({ page }) => {
  await page.goto('/journey?phase=2')
  await page.getByTestId('j-expand').click()
  const text = await page.locator('body').innerText()
  expect(text.split('\n').filter((l) => VI.test(l))).toEqual([])
  const labels = await page.$$eval('[aria-label], [alt], [placeholder], [title]', (els) =>
    els.flatMap((e) => ['aria-label', 'alt', 'placeholder', 'title'].map((a) => e.getAttribute(a) ?? '')),
  )
  expect(labels.filter((l) => VI.test(l))).toEqual([])
  await page.locator('[data-testid=j-card][data-id=c3]').click()
  const dt = await page.getByTestId('jd').innerText()
  expect(dt.split('\n').filter((l) => VI.test(l))).toEqual([])
})

test('thanh bên và F3 có link tới Toàn cảnh luồng', async ({ page }) => {
  await page.goto('/case/a1?lang=en')
  await expect(page.locator('[data-testid=journey-link]:visible')).toHaveAttribute('href', '/journey?lang=en')
  await page.goto('/case/f3')
  await page.getByTestId('journey-cta').getByRole('link').click()
  await expect(page).toHaveURL(/\/journey$/)
  await expect(page.getByTestId('j-canvas')).toBeVisible()
})
