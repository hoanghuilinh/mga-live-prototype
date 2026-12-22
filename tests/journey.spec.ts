// /journey (v3.04, viết lại v3.05 theo ui-journey-review): canvas mọi màn, khung nhánh, camera có lò xo,
// bảng lệnh ⌘K, màn chi tiết toàn cửa sổ, JA không còn tiếng Việt.
import { existsSync } from 'node:fs'
import { test, expect, type Page } from '@playwright/test'
import { CASES } from '../src/cases/registry'
import { JOURNEY, journeyOrder, detailOrder } from '../src/data/journey'

test.use({ viewport: { width: 1600, height: 1000 } })

const VI = /[ăâđêôơưĂÂĐÊÔƠƯàảãáạằẳẵắặầẩẫấậèẻẽéẹềểễếệìỉĩíịòỏõóọồổỗốộờởỡớợùủũúụừửữứựỳỷỹýỵ]/
const SCREENS = Object.keys(CASES).filter((id) => !CASES[id].doc)
const P1 = journeyOrder(JOURNEY.filter((l) => l.phase === 1))
const pctOf = async (p: Page) => Number((await p.getByTestId('j-pct').textContent())!.replace('%', ''))
const ready = async (p: Page) => {
  await expect(p.getByTestId('j-loader')).toHaveCount(0)
  await p.getByTestId('j-help-ok').click()
}

test('dữ liệu: mỗi màn (77 case) có đúng một chỗ trên sơ đồ và trong thứ tự xem, có đủ ảnh JA và EN', () => {
  const all = journeyOrder()
  expect(all.length).toBe(new Set(all).size)
  expect([...all].sort()).toEqual([...SCREENS].sort())
  expect(detailOrder().map((s) => s.id).sort()).toEqual([...SCREENS].sort())
  for (const lang of ['ja', 'en']) for (const id of all) expect(existsSync(`public/journey/${lang}/${id}.webp`), `${lang}/${id}`).toBe(true)
})

test('mặc định: 100% từ góc trái trên, phase 1, nhánh thu gọn; mở hết hiện đủ màn phase 1, phase 1 + 2 đủ 77', async ({ page }) => {
  await page.goto('/journey')
  await expect(page.getByTestId('j-pct')).toHaveText('100%')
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

test('khung nhánh: không chồng lên nhau và không đè lên màn trên trục, kể cả khi mở hết (phase 1 + 2)', async ({ page }) => {
  await page.goto('/journey?phase=2')
  await page.getByTestId('j-expand').click()
  const boxes = await page.$$eval('[data-testid=j-region]', (els) => (els as HTMLElement[]).map((e) => ({ x: e.offsetLeft, y: e.offsetTop, w: e.offsetWidth, h: e.offsetHeight })))
  const ids = JOURNEY.flatMap((l) => l.spine.flatMap((s) => ('id' in s ? [s.id] : [])))
  const spine = await page.$$eval('[data-testid=j-card]', (els, ids) => (els as HTMLElement[]).filter((e) => ids.includes(e.dataset.id!)).map((e) => ({ x: e.offsetLeft, y: e.offsetTop, w: e.offsetWidth, h: e.offsetHeight })), ids)
  expect(spine.length).toBe(ids.length)
  const hit = (a: (typeof boxes)[0], b: (typeof boxes)[0]) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) expect(hit(boxes[i], boxes[j]), `box ${i}/${j}`).toBe(false)
  for (const b of boxes) for (const s of spine) expect(hit(b, s)).toBe(false)
})

test('nhánh: bấm nút dưới màn để mở và bay tới khung; X trên khung thu gọn và về chỗ cũ', async ({ page }) => {
  await page.goto('/journey')
  await ready(page)
  const chip = page.locator('[data-testid=j-chip][data-branch=a8-share]')
  await expect(chip).toHaveAttribute('aria-expanded', 'false')
  await chip.click()
  await expect(chip).toHaveCount(0) // v3.15: nút biến thành khung tại chỗ
  const box = page.locator('[data-testid=j-region][data-box=a8-share]')
  await expect(box).toBeVisible()
  await page.waitForTimeout(800)
  const b = (await box.boundingBox())!
  const v = (await page.getByTestId('j-canvas').boundingBox())!
  expect(b.x).toBeGreaterThanOrEqual(v.x)
  expect(b.x + b.width).toBeLessThanOrEqual(v.x + v.width)
  await box.getByTestId('j-region-x').click()
  await expect(page.locator('[data-testid=j-card][data-id=a17]')).toHaveCount(0)
  await expect(chip).toBeFocused()
  await page.waitForTimeout(800)
  await expect(page.getByTestId('j-pct')).toHaveText('100%')
})

test('Ctrl + cuộn chuột: mỗi nấc khoảng 1,28 lần (trước v3.05 là 2,7 lần, 16% nhảy lên 200%)', async ({ page }) => {
  await page.goto('/journey')
  await ready(page)
  await page.mouse.move(800, 500)
  await page.keyboard.down('Control')
  await page.mouse.wheel(0, -100)
  await page.keyboard.up('Control')
  await page.waitForTimeout(700)
  const once = await pctOf(page)
  expect(once).toBeGreaterThanOrEqual(124)
  expect(once).toBeLessThanOrEqual(132)
  await page.keyboard.down('Control')
  for (let i = 0; i < 3; i++) await page.mouse.wheel(0, 100)
  await page.keyboard.up('Control')
  await page.waitForTimeout(800)
  const three = await pctOf(page)
  expect(three).toBeGreaterThanOrEqual(56)
  expect(three).toBeLessThanOrEqual(66)
})

test('cuộn và kéo không vẽ lại cây React (camera ghi thẳng transform)', async ({ page }) => {
  await page.goto('/journey')
  await ready(page)
  const card = page.locator('[data-testid=j-card][data-id=a2]')
  await card.evaluate((el) => ((el as HTMLElement & { __mark?: number }).__mark = 1))
  await page.mouse.move(800, 500)
  for (let i = 0; i < 5; i++) await page.mouse.wheel(0, 80)
  // Cùng một phần tử DOM, không bị dựng lại; transform của world đổi.
  expect(await card.evaluate((el) => (el as HTMLElement & { __mark?: number }).__mark)).toBe(1)
  await expect(page.getByTestId('j-world')).toHaveAttribute('style', /matrix\(1, ?0, ?0, ?1, ?0, ?-?\d/)
})

test('màn chi tiết: ảnh lớn, chạy thử bằng máy thật, trước/sau theo nhánh, Esc đóng, link giữ trạng thái', async ({ page }) => {
  await page.goto('/journey?lang=en')
  await ready(page)
  await page.locator('[data-testid=j-card][data-id=a8]').click()
  await expect(page).toHaveURL(/detail=a8/)
  const d = page.getByTestId('jd')
  await expect(d.getByRole('dialog')).toBeVisible()
  await expect(page.getByTestId('jd-img')).toHaveAttribute('src', '/journey/en/a8.webp')
  await expect(page.getByTestId('jd-branch')).toHaveCount(5)
  await page.getByTestId('jd-live').click()
  await expect(page.getByTestId('jd-frame')).toHaveAttribute('src', '/embed/a8?lang=en')
  await expect(page.frameLocator('[data-testid=jd-frame]').locator('[data-testid=phone]')).toBeVisible()
  // Máy nằm trọn trong vùng giữa, không đè lên thanh Trước/Sau.
  const f = (await page.getByTestId('jd-frame').boundingBox())!
  const n = (await page.getByTestId('jd-next').boundingBox())!
  expect(f.y + f.height).toBeLessThanOrEqual(n.y)
  await page.getByTestId('jd-next').click()
  await expect(page).toHaveURL(/detail=a7/) // sau màn trên trục là các màn trong nhánh của nó
  await expect(page.getByTestId('jd-open')).toHaveAttribute('href', '/case/a7?lang=en')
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
  await page.getByTestId('jd-live').click()
  await expect(page.getByTestId('jd-frame')).toHaveAttribute('src', '/embed/p26?lang=ja&phase=2')
  await page.getByTestId('jd-close').click()
  await expect(page.getByTestId('jd')).toHaveCount(0)
  await expect(page.locator('[data-testid=j-card][data-id=p26]')).toBeVisible()
})

test('bảng lệnh: / hoặc ⌘K, gõ không dấu vẫn ra, Enter bay tới màn (mở nhánh, bật phase 2), Shift + Enter mở chi tiết', async ({ page }) => {
  await page.goto('/journey')
  await ready(page)
  await page.keyboard.press('/')
  await expect(page.getByTestId('j-pal-input')).toBeFocused()
  await page.keyboard.type('p17')
  await expect(page.getByTestId('j-pal-item').first()).toHaveAttribute('data-key', 'p17')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/phase=2/)
  const card = page.locator('[data-testid=j-card][data-id=p17]')
  await expect(card).toBeVisible()
  await page.waitForTimeout(700)
  const b = (await card.boundingBox())!
  const v = (await page.getByTestId('j-canvas').boundingBox())!
  expect(b.x).toBeGreaterThanOrEqual(v.x)
  expect(b.x + b.width).toBeLessThanOrEqual(v.x + v.width)
  expect(b.y + b.height).toBeLessThanOrEqual(v.y + v.height)
  await page.goto('/journey?lang=en')
  await expect(page.getByTestId('j-loader')).toHaveCount(0)
  await page.keyboard.press('Control+k')
  await expect(page.getByTestId('j-pal-input')).toBeFocused()
  await page.keyboard.type('moi tu binh luan')
  await expect(page.getByTestId('j-pal-item').first()).toHaveAttribute('data-key', 'c2')
  await page.keyboard.press('Shift+Enter')
  await expect(page).toHaveURL(/detail=c2/)
})

test('phím tắt và nút: + − 0 1, nút Đến dưới màn nhắc lại bay tới màn đích', async ({ page }) => {
  await page.goto('/journey')
  await ready(page)
  await page.getByTestId('j-zin').click()
  await page.waitForTimeout(600)
  expect(await pctOf(page)).toBe(125)
  await page.getByTestId('j-zout').click()
  await page.getByTestId('j-zout').click()
  await page.waitForTimeout(600)
  expect(await pctOf(page)).toBe(80)
  await page.keyboard.press('0')
  await page.waitForTimeout(700)
  expect(await pctOf(page)).toBeLessThan(80)
  await page.keyboard.press('1')
  await page.waitForTimeout(700)
  await expect(page.getByTestId('j-pct')).toHaveText('100%')
  await page.locator('[data-testid=j-go][data-go=d1]').click()
  await page.waitForTimeout(700)
  const b = (await page.locator('[data-testid=j-card][data-id=d1]').boundingBox())!
  expect(b.x).toBeGreaterThan(0)
  expect(b.x + b.width).toBeLessThan(1600)
})

test('kéo canvas di chuyển sơ đồ đúng quãng kéo, kéo không mở màn chi tiết', async ({ page }) => {
  await page.goto('/journey')
  await ready(page)
  const card = page.locator('[data-testid=j-card][data-id=a2]')
  const b0 = (await card.boundingBox())!
  await page.mouse.move(b0.x + 50, b0.y + 150)
  await page.mouse.down()
  await page.mouse.move(b0.x - 150, b0.y + 50, { steps: 8 })
  await page.waitForTimeout(150) // dừng tay trước khi thả: không có quán tính
  await page.mouse.up()
  await page.waitForTimeout(300)
  const b1 = (await card.boundingBox())!
  expect(Math.round(b0.x - b1.x)).toBe(200)
  expect(Math.round(b0.y - b1.y)).toBe(100)
  await expect(page.getByTestId('jd')).toHaveCount(0)
})

test('chế độ 日本語 không còn chữ tiếng Việt (mở hết nhánh, phase 1 + 2, màn chi tiết, bảng lệnh)', async ({ page }) => {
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
  await page.keyboard.press('Escape')
  await expect(page.getByTestId('jd')).toHaveCount(0)
  await page.keyboard.press('Control+k')
  const pt = await page.getByTestId('j-pal').innerText()
  expect(pt.split('\n').filter((l) => VI.test(l))).toEqual([])
})

test('màn hẹp (iPhone): canvas, màn chi tiết không tràn, không chồng chữ lên ảnh', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
  const page = await ctx.newPage()
  await page.goto('/journey?detail=a8')
  await page.waitForTimeout(600) // ảnh bay ra xong
  const img = (await page.getByTestId('jd-img').boundingBox())!
  const prev = (await page.getByTestId('jd-prev').boundingBox())!
  expect(img.x).toBeGreaterThanOrEqual(0)
  expect(img.x + img.width).toBeLessThanOrEqual(390)
  expect(img.y + img.height).toBeLessThanOrEqual(prev.y)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
  await ctx.close()
})

test('thanh bên và F3 có link tới Toàn cảnh luồng', async ({ page }) => {
  await page.goto('/case/a1?lang=en')
  await expect(page.locator('[data-testid=journey-link]:visible')).toHaveAttribute('href', '/journey?lang=en')
  await page.goto('/case/f3')
  await page.getByTestId('journey-cta').getByRole('link').click()
  await expect(page).toHaveURL(/\/journey$/)
  await expect(page.getByTestId('j-canvas')).toBeVisible()
})

test('bảng lệnh: danh sách không tràn ngang, chữ bên phải cắt gọn trong dòng (v3.09, Linh gửi ảnh)', async ({ browser }) => {
  for (const [w, h] of [[1280, 800], [1900, 1000], [390, 844]])
    for (const lang of ['en', 'ja']) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h } })
      const page = await ctx.newPage()
      await page.goto(`/journey?lang=${lang}&phase=2`)
      await ready(page)
      await page.keyboard.press('Control+k')
      const list = page.locator('#j-pal-list')
      await expect(list).toBeVisible()
      const m = await list.evaluate((el) => {
        const box = el.getBoundingClientRect()
        const out = [...el.querySelectorAll('[data-testid=j-pal-item] *')].filter((c) => c.getBoundingClientRect().right > box.right - 8 + 0.5).length
        return { sw: el.scrollWidth, cw: el.clientWidth, out }
      })
      expect(m.sw, `${w} ${lang}: scrollWidth`).toBeLessThanOrEqual(m.cw)
      expect(m.out, `${w} ${lang}: phần tử lấn ra ngoài dòng`).toBe(0)
      await ctx.close()
    }
})

test('ảnh màn phẳng như nút Chụp màn hình: không bo, không khung, không góc đen (v3.10, Linh gửi ảnh)', async ({ page }) => {
  await page.goto('/journey?lang=ja')
  await ready(page)
  const img = page.locator('[data-testid=j-card][data-id=a1] img')
  await expect(img).toBeVisible()
  const r = await img.evaluate(async (el: HTMLImageElement) => {
    await el.decode()
    const c = document.createElement('canvas')
    c.width = el.naturalWidth
    c.height = el.naturalHeight
    const g = c.getContext('2d')!
    g.drawImage(el, 0, 0)
    const px = (x: number, y: number) => [...g.getImageData(x, y, 1, 1).data].slice(0, 3)
    const w = c.width - 1
    const h = c.height - 1
    return { w: el.naturalWidth, h: el.naturalHeight, radius: getComputedStyle(el).borderTopLeftRadius, corners: [px(0, 0), px(w, 0), px(0, h), px(w, h), px(0, h >> 1), px(w, h >> 1)] }
  })
  expect([r.w, r.h]).toEqual([786, 1704])
  expect(r.radius).toBe('0px')
  // A1 nền trắng: mọi góc và mép phải sáng (trước đây là viền khung máy màu đen).
  for (const c of r.corners) expect(Math.min(...c), JSON.stringify(r.corners)).toBeGreaterThan(230)
  await page.locator('[data-testid=j-card][data-id=a1]').click()
  await expect(page.getByTestId('jd-img')).toHaveCSS('border-top-left-radius', '0px')
})

test('đầu và cuối mỗi luồng là ảnh màn thật, không phải ô chữ (v3.16): B1 có A1 ngay bên trái; bấm xem được, đóng thì ở nguyên chỗ', async ({ page }) => {
  for (const l of JOURNEY) for (const s of l.spine) if (!('id' in s)) expect(SCREENS, `${l.id}/${s.key}`).toContain(s.go)
  await page.goto('/journey?phase=2')
  await ready(page)
  const refs = page.getByTestId('j-ref')
  await expect(refs).toHaveCount(JOURNEY.flatMap((l) => l.spine).filter((s) => !('id' in s)).length)
  const a1 = page.locator('[data-node=viewer-start]')
  await expect(a1.locator('img')).toHaveAttribute('src', '/journey/ja/a1.webp')
  // Cùng hàng, cùng cỡ với B1, ngay bên trái.
  const at = (sel: string) => page.locator(sel).evaluate((e) => { const el = e as HTMLElement; return { x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight } })
  const [r, b] = [await at('[data-node=viewer-start]'), await at('[data-node=b1]')]
  expect([r.y, r.w, r.h]).toEqual([b.y, b.w, b.h])
  expect(b.x - (r.x + r.w)).toBeLessThanOrEqual(136)
  await page.goto('/journey?node=b1') // hộp hướng dẫn đã ẩn từ lần mở trước
  await expect(page.getByTestId('j-loader')).toHaveCount(0)
  const before = (await a1.boundingBox())!
  await a1.click()
  await expect(page).toHaveURL(/detail=a1/)
  await page.keyboard.press('Escape')
  await expect(page).not.toHaveURL(/detail=/)
  await page.waitForTimeout(500)
  const after = (await a1.boundingBox())!
  expect(Math.abs(after.x - before.x) + Math.abs(after.y - before.y)).toBeLessThan(2)
})

test('nét khi phóng to (v3.17): lớp vẽ riêng chỉ bật lúc di chuyển, đứng yên thì tắt; ảnh đủ điểm cho 150%', async ({ page }) => {
  await page.goto('/journey?node=b1')
  await ready(page)
  const wc = () => page.getByTestId('j-world').evaluate((e) => getComputedStyle(e).willChange)
  await expect.poll(wc).toBe('auto')
  await page.mouse.move(800, 30 + 500)
  await page.mouse.down()
  await page.mouse.move(700, 480, { steps: 4 })
  expect(await wc()).toBe('transform')
  await page.waitForTimeout(400) // giữ chuột đứng yên: vẫn đang kéo
  expect(await wc()).toBe('transform')
  await page.mouse.up()
  await expect.poll(wc).toBe('auto')
  await page.getByTestId('j-zin').click()
  await page.getByTestId('j-zin').click()
  await expect.poll(wc).toBe('auto')
  // Không lớp cha nào của ảnh còn giữ lớp vẽ riêng hay hiệu ứng mờ; ảnh gốc rộng hơn cỡ đang hiện.
  const img = await page.locator('[data-node=viewer-start] img').evaluate((el) => {
    const bad: string[] = []
    for (let e: Element | null = el; e; e = e.parentElement) {
      const c = getComputedStyle(e)
      if (c.filter !== 'none' || c.willChange !== 'auto') bad.push(`${e.tagName} ${c.filter} ${c.willChange}`)
    }
    return { bad, natural: (el as HTMLImageElement).naturalWidth, shown: el.getBoundingClientRect().width }
  })
  expect(img.bad).toEqual([])
  expect(img.natural).toBeGreaterThanOrEqual(img.shown * 2)
})

test('màn chi tiết (v3.18, Linh gửi ảnh): nền đặc không mờ, chữ đủ tương phản, danh sách từ trên cùng, nút Trước/Sau có tên màn', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 900 })
  for (const [lang, id] of [['ja', 'a1'], ['en', 'a1'], ['ja', 'e4']]) {
    await page.goto(`/journey?detail=${id}&lang=${lang}`)
    await expect(page.getByTestId('jd-img')).toBeVisible()
    const r = await page.getByTestId('jd').evaluate((root) => {
      const g = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!
      const rgba = (c: string) => {
        g.clearRect(0, 0, 1, 1)
        g.fillStyle = c
        g.fillRect(0, 0, 1, 1)
        return [...g.getImageData(0, 0, 1, 1).data]
      }
      const lum = (c: number[]) => {
        const f = (v: number) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4)
        return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2])
      }
      const veil = getComputedStyle(root.firstElementChild!)
      const vbg = rgba(veil.backgroundColor)
      const over = (top: number[], under: number[]) => top.slice(0, 3).map((v, i) => (v * top[3]) / 255 + under[i] * (1 - top[3] / 255))
      const blur = [...root.querySelectorAll('*')].filter((e) => getComputedStyle(e).backdropFilter !== 'none' || getComputedStyle(e).maskImage !== 'none').length
      const low: string[] = []
      root.querySelectorAll<HTMLElement>('nav *, aside *, footer *').forEach((e) => {
        if (!e.offsetParent || e.closest('[disabled]') || ![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim())) return
        const chain: number[][] = []
        for (let p: Element | null = e; p && p !== root; p = p.parentElement) chain.unshift(rgba(getComputedStyle(p).backgroundColor))
        const bg = chain.reduce((u, t) => over(t, u), vbg.slice(0, 3))
        const [a, b] = [lum(rgba(getComputedStyle(e).color)), lum(bg)]
        const k = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
        if (k < 4.5) low.push(`${e.textContent!.trim().slice(0, 30)}: ${k.toFixed(2)}`)
      })
      return { alpha: vbg[3], blur, low, stage: lum(vbg) }
    })
    expect(r.alpha, 'nền đặc').toBe(255)
    expect(r.blur).toBe(0)
    expect(r.stage, 'vùng giữa đủ khác màn trắng').toBeLessThan(0.86)
    expect(r.low).toEqual([])
    expect((await page.getByTestId('jd-outline').first().boundingBox())!.y).toBeLessThan(80)
    await expect(page.getByTestId('jd-close')).not.toBeFocused()
    if (id !== 'a1') continue
    await expect(page.getByTestId('jd-next')).toContainText('E4')
    await expect(page.getByTestId('jd-next')).toContainText(lang === 'ja' ? '古いバージョン' : 'App bản cũ')
  }
  // Màn ở cuối danh sách vẫn được cuộn vào khung nhìn.
  await page.goto('/journey?detail=d8')
  await expect(page.locator('[data-testid=jd-outline][aria-current=true]')).toBeInViewport()
  // Chạy thử: trang trong iframe trong suốt, không lộ ô trắng quanh máy.
  await page.getByTestId('jd-live').click()
  const f = page.frameLocator('[data-testid=jd-frame]')
  await expect(f.locator('[data-testid=phone]')).toBeVisible()
  expect(await f.locator('html').evaluate((h) => getComputedStyle(h).getPropertyValue('--device-shadow'))).toBe('none') // bóng không bị iframe cắt thành vệt
  expect(await f.locator('body').evaluate((b) => [getComputedStyle(b).backgroundColor, getComputedStyle(b.parentElement!).backgroundColor])).toEqual(['rgba(0, 0, 0, 0)', 'rgba(0, 0, 0, 0)'])
})
