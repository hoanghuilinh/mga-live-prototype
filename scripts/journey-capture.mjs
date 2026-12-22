// Chụp ảnh màn điện thoại thật của mọi case cho trang Toàn cảnh luồng (/journey).
// Chạy khi giao diện đổi: pnpm build && pnpm exec next start -p 3300, rồi
//   BASE=http://localhost:3300 node scripts/journey-capture.mjs [id ...]
// Ảnh: public/journey/<ja|en>/<id>.webp, 786 × 1704 (iPhone, dọc, gấp 2 kích thước thật), chụp sau 1,8 giây như khi mở case,
// trừ các màn có cách chụp riêng trong scripts/journey-shots.mjs (v3.11).
// v3.10 (Linh): ảnh phẳng như nút Chụp màn hình: không khung máy, không bo góc, không thanh home, không viền đen.
import { chromium } from '@playwright/test'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { openCase } from './phone-open.mjs'

const BASE = process.env.BASE ?? 'http://localhost:3300'
const data = JSON.parse(readFileSync(new URL('../src/data/legacy-content.json', import.meta.url), 'utf8'))
const only = process.argv.slice(2)
const ids = Object.keys(data.cases).filter((id) => !data.cases[id].doc && (!only.length || only.includes(id)))

const browser = await chromium.launch()
for (const lang of ['ja', 'en']) mkdirSync(new URL(`../public/journey/${lang}/`, import.meta.url), { recursive: true })
const jobs = ['ja', 'en'].flatMap((lang) => ids.map((id) => [lang, id]))
// 5 trang cùng lúc: đồng hồ giả nên ảnh không phụ thuộc tốc độ máy. Tỉ lệ 2 để ảnh nét khi phóng to ở màn chi tiết.
await Promise.all(
  Array.from({ length: 5 }, async () => {
    for (let job = jobs.shift(); job; job = jobs.shift()) {
      const [lang, id] = job
      const ph = await openCase(browser, BASE, lang, id, 2)
      const page = ph.page()
      const png = await page.screenshot({ clip: (await ph.boundingBox()) ?? undefined })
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
      await page.context().close()
      process.stdout.write(`${lang}/${id} `)
    }
  }),
)
await browser.close()
console.log('\nxong:', ids.length * 2, 'ảnh')
