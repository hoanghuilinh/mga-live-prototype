// So file Figma với prototype (v3.23): chữ, link và điểm ảnh của từng màn. Chạy sau mỗi lần đồng bộ: docs/07_FIGMA_SYNC.md.
//   OUT=<thư mục figma-export> node scripts/figma-audit.mjs
// Cần sẵn trong OUT: figma-<ja|en>.json (kết quả scripts/figma-dump.txt) và figma-<ja|en>.png (ảnh cả trang ở đúng cỡ, 1 điểm = 1 pt).
// Figma vẽ chữ khác trình duyệt nên không bao giờ trùng từng điểm: bình thường 0,2 đến 1%, chỉ xem màn trên 1,5%.
import { chromium } from '@playwright/test'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const OUT = resolve(process.env.OUT ?? '.')
const LIMIT = 1.5
const manifest = JSON.parse(readFileSync(join(OUT, 'manifest.json'), 'utf8'))
const wires = JSON.parse(readFileSync(join(OUT, 'wires.json'), 'utf8')) // dây vẽ trên màn (figma-board): ảnh prototype không có, phải vẽ thêm trước khi so
const b64 = (f) => readFileSync(f).toString('base64')
const browser = await chromium.launch()
let bad = 0

async function audit(lang) {
  const { screens } = JSON.parse(readFileSync(join(OUT, `figma-${lang}.json`), 'utf8'))
  const mine = manifest.filter((m) => m.lang === lang)
  const page = await browser.newPage({ viewport: { width: 2400, height: 4000 } })

  // all: mọi chữ trong màn; seen: chữ nhìn thấy trọn vẹn. Figma bỏ dòng cuộn khuất, dòng khuất một phần thì có hoặc không đều đúng.
  const web = {}
  for (const file of new Set(mine.map((m) => m.file))) {
    await page.goto(`file://${join(OUT, file)}`)
    Object.assign(
      web,
      await page.evaluate(() =>
        Object.fromEntries(
          [...document.querySelectorAll('.screen')].map((s) => {
            const all = []
            const seen = []
            const walk = document.createTreeWalker(s, NodeFilter.SHOW_TEXT)
            while (walk.nextNode()) {
              const n = walk.currentNode
              if (!n.data.trim() || n.parentElement.closest('style,script')) continue
              const range = document.createRange()
              range.selectNodeContents(n)
              const r = range.getBoundingClientRect()
              let [l, t, rt, b] = [r.left, r.top, r.right, r.bottom]
              for (let e = n.parentElement; e && e !== s.parentElement; e = e.parentElement) {
                if (getComputedStyle(e).overflow === 'visible') continue
                const c = e.getBoundingClientRect()
                ;[l, t, rt, b] = [Math.max(l, c.left), Math.max(t, c.top), Math.min(rt, c.right), Math.min(b, c.bottom)]
              }
              all.push(n.data)
              if (rt - l > r.width * 0.9 && b - t > r.height * 0.9) seen.push(n.data)
            }
            for (const i of s.querySelectorAll('input,textarea')) all.push(i.value || i.placeholder)
            return [s.id, { all, seen }]
          }),
        ),
      ),
    )
  }
  const flat = (t) => t.replace(/\s+/g, '')
  const say = (...a) => (bad++, console.log(lang, ...a))
  for (const [name, , , head, text] of screens) {
    const id = name.split(' ')[0].toLowerCase()
    if (!web[id]) {
      if (mine.length === 77) say(name, 'có trong Figma nhưng không có trong prototype')
      continue
    }
    const all = flat(web[id].all.join('')).replaceAll('|', '')
    const inFigma = text.replaceAll('|', '')
    const extra = text.split('|').filter((t) => !all.includes(t))
    const missing = web[id].seen.map((t) => flat(t).replaceAll('|', '')).filter((t) => !inFigma.includes(t))
    if (extra.length || missing.length) say(name, 'khác chữ: Figma có', extra.join(' | ') || '(thiếu)', '; prototype có', missing.join(' | ') || '(không có)')
    const want = `/case/${id}?lang=${lang}${/^p\d/.test(id) ? '&phase=2' : ''}`
    if (!head.endsWith(want)) say(name, 'sai link', head)
  }
  const have = new Set(screens.map((s) => s[0].split(' ')[0].toLowerCase()))
  for (const m of mine) if (!have.has(m.id)) say(m.id, 'chưa có trong Figma')

  const shot = join(OUT, `figma-${lang}.png`)
  if (!existsSync(shot)) return say(`thiếu ${shot}, chưa so được hình`)
  await page.goto('about:blank')
  await page.evaluate(async (src) => {
    window.sheet = await createImageBitmap(await (await fetch(`data:image/png;base64,${src}`)).blob())
  }, b64(shot))
  const score = []
  for (const [name, x, y] of screens) {
    const id = name.toLowerCase()
    if (!web[id]) continue // khung nhắc lại dùng cùng nội dung
    const [pct, both] = await page.evaluate(
      async ([src, x, y, svg]) => {
        const [W, H] = [393, 852]
        const pic = await createImageBitmap(await (await fetch(`data:image/png;base64,${src}`)).blob())
        const c = Object.assign(document.createElement('canvas'), { width: W * 2 + 8, height: H })
        const g = c.getContext('2d', { willReadFrequently: true })
        g.fillStyle = '#fff'
        g.fillRect(0, 0, W, H)
        g.drawImage(window.sheet, x, y, W, H, 0, 0, W, H)
        g.drawImage(pic, W + 8, 0)
        if (svg) {
          const im = new Image()
          im.src = `data:image/svg+xml,${encodeURIComponent(svg)}`
          await im.decode()
          g.drawImage(im, W + 8, 0)
        }
        const A = g.getImageData(0, 0, W, H).data
        const B = g.getImageData(W + 8, 0, W, H).data
        // Một điểm chỉ tính là lệch khi không giống điểm nào trong 1 pt xung quanh ở ảnh kia.
        const off = (P, Q, i, j) => {
          const p = (j * W + i) * 4
          for (let v = Math.max(0, j - 1); v <= Math.min(H - 1, j + 1); v++)
            for (let u = Math.max(0, i - 1); u <= Math.min(W - 1, i + 1); u++) {
              const q = (v * W + u) * 4
              if (Math.max(Math.abs(P[p] - Q[q]), Math.abs(P[p + 1] - Q[q + 1]), Math.abs(P[p + 2] - Q[q + 2])) <= 48) return false
            }
          return true
        }
        let n = 0
        for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (off(A, B, i, j) || off(B, A, i, j)) n++
        return [+((n / W / H) * 100).toFixed(2), c.toDataURL('image/png').split(',')[1]]
      },
      [b64(join(OUT, `${lang}-${id}.png`)), x, y, wires[id]],
    )
    score.push([pct, id])
    if (pct > LIMIT) {
      const f = join(OUT, `khac-${lang}-${id}.png`)
      writeFileSync(f, Buffer.from(both, 'base64'))
      say(id, `lệch hình ${pct}%, xem ${f} (trái: Figma, phải: prototype)`)
    }
  }
  score.sort((a, b) => b[0] - a[0])
  console.log(lang, `${score.length} màn, lệch trung bình ${(score.reduce((s, v) => s + v[0], 0) / score.length).toFixed(2)}%, cao nhất:`, score.slice(0, 8).map((s) => `${s[1]} ${s[0]}%`).join(', '))
}

await Promise.all(['ja', 'en'].map(audit))
await browser.close()
console.log(bad ? `${bad} chỗ khác` : 'Không có chỗ khác nào ngoài sai số vẽ chữ')
process.exitCode = bad ? 1 : 0
