// Chụp ảnh màn điện thoại thật của mọi case cho trang Toàn cảnh luồng (/journey).
// Chạy khi giao diện đổi: pnpm build && pnpm exec next start -p 3300, rồi
//   BASE=http://localhost:3300 node scripts/journey-capture.mjs [id ...]
// Ảnh: public/journey/<ja|en>/<id>.webp, 786 × 1704 (iPhone, dọc, gấp 2 kích thước thật), chụp sau 1,8 giây như khi mở case,
// trừ các màn có cách chụp riêng trong scripts/journey-shots.mjs (v3.11).
// v3.10 (Linh): ảnh phẳng như nút Chụp màn hình: không khung máy, không bo góc, không thanh home, không viền đen.
import { chromium } from '@playwright/test'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const BASE = process.env.BASE ?? 'http://localhost:3300'
const data = JSON.parse(readFileSync(new URL('../src/data/legacy-content.json', import.meta.url), 'utf8'))
const only = process.argv.slice(2)
const ids = Object.keys(data.cases).filter((id) => !data.cases[id].doc && (!only.length || only.includes(id)))

import { SHOTS } from './journey-shots.mjs'

const browser = await chromium.launch()
// deviceScaleFactor 2: ảnh nét khi phóng to ở màn chi tiết; vị trí lẻ nửa điểm của máy thành số nguyên điểm ảnh nên mép không bị pha màu.
const page = await browser.newPage({ viewport: { width: 1600, height: 1200 }, deviceScaleFactor: 2, reducedMotion: 'reduce' })
const FLAT = '[data-testid=device] > [aria-hidden]{display:none!important}[data-testid=phone]{border-radius:0!important}[data-testid=home-indicator]{display:none!important}'
for (const lang of ['ja', 'en']) {
  mkdirSync(new URL(`../public/journey/${lang}/`, import.meta.url), { recursive: true })
  for (const id of ids) {
    const phase = /^p\d/.test(id) ? 2 : 1
    await page.goto(`${BASE}/case/${id}?lang=${lang}&dev=ios&or=port&phase=${phase}&zoom=real`)
    const ph = page.locator('[data-testid=phone]:visible')
    await ph.waitFor()
    await page.addStyleTag({ content: FLAT })
    const shot = SHOTS[id]
    if (shot?.steps) {
      await page.waitForTimeout(1200)
      for (const st of shot.steps) {
        let scope = ph
        if (st.within === 'alertdialog') scope = ph.getByRole('alertdialog')
        else if (st.within) scope = ph.getByTestId(st.within)
        const btn = st.testid ? ph.getByTestId(st.testid).first() : scope.getByRole('button', { name: st[lang], exact: true })
        await btn.click()
        await page.waitForTimeout(500)
      }
    }
    await page.waitForTimeout(shot?.wait ?? 1800)
    // Chụp sai màn thì dừng, không ghi ảnh (v3.11): dấu hiệu phải đang hiện trên điện thoại.
    if (shot?.see) {
      const see = shot.see
      const mark = see.testid ? ph.getByTestId(see.testid).first() : see.slot ? ph.locator(`[data-slot=${see.slot}]`).first() : ph.getByText(see[lang]).first()
      if (!(await mark.isVisible())) throw new Error(`${id} (${lang}): không thấy dấu hiệu màn ${JSON.stringify(see)}, ảnh không đúng tên màn`)
    }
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
    process.stdout.write(`${lang}/${id} `)
  }
}
await browser.close()
console.log('\nxong:', ids.length * 2, 'ảnh')
