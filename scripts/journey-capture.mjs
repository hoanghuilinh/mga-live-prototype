// Chụp ảnh màn điện thoại thật của mọi case cho trang Toàn cảnh luồng (/journey).
// Chạy khi giao diện đổi: pnpm build && pnpm exec next start -p 3300, rồi
//   BASE=http://localhost:3300 node scripts/journey-capture.mjs [id ...]
// Ảnh: public/journey/<ja|en>/<id>.webp, 393 × 852 (iPhone, dọc, kích thước thật), chụp sau 1,8 giây như khi mở case.
import { chromium } from '@playwright/test'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const BASE = process.env.BASE ?? 'http://localhost:3300'
const data = JSON.parse(readFileSync(new URL('../src/data/legacy-content.json', import.meta.url), 'utf8'))
const only = process.argv.slice(2)
const ids = Object.keys(data.cases).filter((id) => !data.cases[id].doc && (!only.length || only.includes(id)))

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1600, height: 1200 }, reducedMotion: 'reduce' })
for (const lang of ['ja', 'en']) {
  mkdirSync(new URL(`../public/journey/${lang}/`, import.meta.url), { recursive: true })
  for (const id of ids) {
    const phase = /^p\d/.test(id) ? 2 : 1
    await page.goto(`${BASE}/case/${id}?lang=${lang}&dev=ios&or=port&phase=${phase}&zoom=real`)
    const ph = page.locator('[data-testid=phone]:visible')
    await ph.waitFor()
    await page.waitForTimeout(1800)
    const png = await ph.screenshot()
    // Đổi sang WebP ngay trong trình duyệt (không cần thêm thư viện ảnh).
    const b64 = await page.evaluate(async (src) => {
      const img = await createImageBitmap(await (await fetch(`data:image/png;base64,${src}`)).blob())
      const c = new OffscreenCanvas(img.width, img.height)
      c.getContext('2d').drawImage(img, 0, 0)
      const blob = await c.convertToBlob({ type: 'image/webp', quality: 0.82 })
      const buf = new Uint8Array(await blob.arrayBuffer())
      let s = ''
      for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode(...buf.subarray(i, i + 0x8000))
      return btoa(s)
    }, png.toString('base64'))
    writeFileSync(new URL(`../public/journey/${lang}/${id}.webp`, import.meta.url), Buffer.from(b64, 'base64'))
    process.stdout.write(`${lang}/${id} `)
  }
}
await browser.close()
console.log('\nxong:', ids.length * 2, 'ảnh')
