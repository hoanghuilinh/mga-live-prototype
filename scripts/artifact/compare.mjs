// So bản artifact với bản Next.js, từng điểm ảnh, cả trang (thanh bên, thanh công cụ, điện thoại):
//   ARTIFACT_PASSWORD=... node scripts/artifact/compare.mjs http://localhost:3300 http://localhost:3100 [ja|en] [thư mục ghi ảnh lệch] [case,case]
// Mức dao động tự nhiên (vòng xoay đang tải, khử răng cưa): chạy với hai địa chỉ giống nhau rồi so.
// Mọi case ở iPhone dọc (openCase: đồng hồ cố định) và các trang tài liệu, luồng, so sánh.
import { mkdirSync, writeFileSync } from 'node:fs'
import { chromium } from '@playwright/test'
import { openCase } from '../phone-open.mjs'
import { key } from './crypt.mjs'

const [A, B, lang = 'ja', dir = 'out/diff', only] = process.argv.slice(2)
mkdirSync(dir, { recursive: true })
const browser = await chromium.launch()
// Mở khoá sẵn bản artifact.
const saved = key().toString('base64')
const context = browser.newContext.bind(browser)
browser.newContext = async (o) => {
  const c = await context(o)
  await c.addInitScript((v) => localStorage.setItem('mga-key', v), saved)
  return c
}
const tool = await browser.newPage()
const nav = await browser.newPage()
await nav.goto(`${A}/case/a1`)
await nav.locator('[data-testid=case-list]:visible a').first().waitFor()
const ids = await nav.evaluate(async () => {
  return [...document.querySelectorAll('[data-testid=case-list] a')].map((a) => a.getAttribute('href').match(/case\/(\w+)/)[1])
})
await nav.goto(`${A}/case/p12?phase=2`)
await nav.locator('[data-testid=case-list]:visible a').first().waitFor()
ids.push(...(await nav.locator('[data-testid=case-list]:visible a').evaluateAll((l) => l.map((a) => a.getAttribute('href').match(/case\/(\w+)/)[1]))))
const cases = [...new Set(ids)]
const docs = cases.filter((c) => /^f\d/.test(c))
const q = lang === 'en' ? '?lang=en' : ''
const amp = q ? `${q}&` : '?'
const pages = [...docs.map((d) => `/case/${d}${q}`), `/journey${q}`, `/journey${amp}phase=2`, `/journey${amp}detail=a8`, `/compare/standby-golive${q}`, `/case/a8${amp}dev=android&or=land&notes=1`, `/case/a8${amp}dev=android&notes=1`, `/case/p12${amp}phase=2&or=land`]
const jobs = [...cases.filter((c) => !docs.includes(c)).map((id) => ({ id })), ...pages.map((path) => ({ path }))].filter((j) => !only || only.split(',').includes(j.id ?? j.path))

async function shoot(base, j) {
  if (j.id) {
    const ph = await openCase(browser, base, lang, j.id)
    const png = await ph.page().screenshot()
    await ph.page().context().close()
    return png
  }
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' })
  const page = await ctx.newPage()
  await page.clock.install({ time: new Date('2026-11-10T12:02:00Z') })
  await page.goto(base + j.path, { waitUntil: 'networkidle' })
  await page.waitForTimeout(1200)
  // Số chạy theo giờ và khung hình video không so được ở trang này: che lại (đã so ở từng case bằng đồng hồ cố định).
  const mask = [page.locator('video'), page.locator('iframe'), ...(j.path.startsWith('/case/a') || j.path.startsWith('/case/p') ? [page.getByTestId('phone')] : [])]
  const png = await page.screenshot({ mask })
  await ctx.close()
  return png
}
const diff = (a, b) =>
  tool.evaluate(
    async ([x, y]) => {
      const read = async (s) => {
        const bm = await createImageBitmap(await (await fetch(`data:image/png;base64,${s}`)).blob())
        const c = new OffscreenCanvas(bm.width, bm.height)
        const g = c.getContext('2d')
        g.drawImage(bm, 0, 0)
        return g.getImageData(0, 0, bm.width, bm.height)
      }
      const [p, r] = [await read(x), await read(y)]
      if (p.width !== r.width || p.height !== r.height) return { n: -1 }
      let n = 0
      let max = 0
      const box = [1e9, 1e9, 0, 0]
      for (let i = 0; i < p.data.length; i += 4) {
        const d = Math.max(Math.abs(p.data[i] - r.data[i]), Math.abs(p.data[i + 1] - r.data[i + 1]), Math.abs(p.data[i + 2] - r.data[i + 2]))
        if (!d) continue
        n++
        max = Math.max(max, d)
        const X = (i / 4) % p.width
        const Y = Math.floor(i / 4 / p.width)
        box[0] = Math.min(box[0], X)
        box[1] = Math.min(box[1], Y)
        box[2] = Math.max(box[2], X)
        box[3] = Math.max(box[3], Y)
      }
      return { n, max, box }
    },
    [a.toString('base64'), b.toString('base64')],
  )

let same = 0
const bad = []
let next = 0
await Promise.all(
  Array.from({ length: 4 }, async () => {
    while (next < jobs.length) {
      const j = jobs[next++]
      const name = j.id ?? j.path
      try {
        const [a, b] = [await shoot(A, j), await shoot(B, j)]
        const d = a.equals(b) ? { n: 0 } : await diff(a, b)
        if (!d.n) same++
        else {
          bad.push(`${name}: ${d.n} điểm, lệch màu tối đa ${d.max}, vùng ${d.box}`)
          const f = name.replace(/\W+/g, '_')
          writeFileSync(`${dir}/${lang}${f}-next.png`, a)
          writeFileSync(`${dir}/${lang}${f}-artifact.png`, b)
        }
      } catch (e) {
        bad.push(`${name}: ${String(e).split('\n')[0]}`)
      }
    }
  }),
)
console.log(`${lang}: ${same}/${jobs.length} trang giống hệt từng điểm ảnh`)
bad.forEach((b) => console.log('  ' + b))
await browser.close()
