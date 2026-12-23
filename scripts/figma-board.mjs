// Dựng nền sơ đồ cho file Figma (v3.22): hướng dẫn bình luận, tên luồng, khung nhánh, dây nối, tên màn.
// Đọc <OUT>/layout.json (do scripts/figma-export.mjs tạo), ghi <OUT>/board.html gồm 3 phần .piece:
// nền trang tiếng Nhật, nền trang tiếng Anh, và một khối chữ JSON vị trí khung để plugin đọc. Quy trình: docs/07_FIGMA_SYNC.md.
//   OUT=<thư mục tạm> node scripts/figma-board.mjs
import { chromium } from '@playwright/test'
import { readFileSync, writeFileSync } from 'node:fs'

const OUT = process.env.OUT
const L = JSON.parse(readFileSync(`${OUT}/layout.json`, 'utf8'))
const [, version, date] = readFileSync(new URL('../src/data/changelog.ts', import.meta.url), 'utf8').match(/\[\s*"(v[\d.]+)",\s*"([^"]+)"/)
const SITE = 'https://mga-live-prototype-beryl.vercel.app'
const K = 393 / 200 // ảnh trên trang web rộng 200, khung trong Figma đúng cỡ máy 393 × 852
const TOP = 600 // chỗ cho phần hướng dẫn phía trên
const HEAD = 56
const px = (n) => `${Math.round(n * K * 100) / 100}px`
const X = (n) => Math.round(n * K)
const Y = (n) => Math.round(n * K) + TOP
const esc = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
const count = new Set(L.nodes.map((n) => n[2])).size
const W = X(L.size[0])
const H = Y(L.size[1])

/** Mũi tên: hướng của đoạn thẳng cuối (dây chỉ đi ngang hoặc dọc). */
const arrow = (d) => {
  const n = d.match(/-?[\d.]+/g).map(Number)
  const [x0, y0, x, y] = n.slice(-4)
  const a = Math.atan2(y - y0, x - x0)
  const p = (dx, dy) => `${(x + dx * Math.cos(a) - dy * Math.sin(a)).toFixed(1)} ${(y + dx * Math.sin(a) + dy * Math.cos(a)).toFixed(1)}`
  return `M ${p(-6, -3.5)} L ${x} ${y} L ${p(-6, 3.5)}`
}

const board = (lang) => `<div class="piece board" style="width:${W}px;height:${H}px">
<div class="intro">
  <h1>MGA Live マルチホスト：全画面${lang === 'en' ? '（英語表示）' : ''}</h1>
  <p class="meta">${version}（${date.split('/').reverse().join('/')}）・iPhone 縦・${count}画面</p>
  <div class="cols">
    <div><h2>コメントの書き方</h2><p>1. C キーを押すか、ツールバーのコメントを選びます。</p><p>2. 気になる場所をクリックし、内容を書いて送信します。</p><p>3. 点線の枠は、ほかの場所にもある同じ画面です。コメントは実線の画面にお願いします。</p></div>
    <div><h2>動く画面で確認する</h2><p>画面名を押すと、プロトタイプの同じ画面が開きます（ログインが必要です）。</p><p>赤い枠はエラー、灰色の枠は1つの画面から分かれる状態です。</p><p>線の始点の丸は、押す場所です。</p></div>
  </div>
</div>
${L.boxes.map((b) => `<div class="box${b[6] ? ' bad' : ''}" style="left:${X(b[0])}px;top:${Y(b[1])}px;width:${X(b[2])}px;height:${X(b[3])}px"><b>${esc(b[4])}</b><span>${b[5]}</span></div>`).join('\n')}
<svg class="lines" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none"><g transform="translate(0 ${TOP}) scale(${K})" stroke-linecap="round" stroke-linejoin="round">${L.edges
  .map(([d, spine, tip]) => `<path d="${d}" stroke="${spine ? '#858585' : '#b5b5b5'}" stroke-width="${spine ? 2 : 1.5}"/>${tip ? `<path d="${arrow(d)}" stroke="${spine ? '#858585' : '#b5b5b5'}" stroke-width="1.5"/>` : ''}`)
  .join('')}</g></svg>
${L.lanes.map((l) => `<div class="lane" style="left:${X(l[0])}px;top:${Y(l[1])}px"><h2>${esc(l[2])}</h2><p>${esc(l[4])}</p></div>`).join('\n')}
${L.labels.map((l) => `<div class="act" style="left:${X(l[0] - 62)}px;bottom:${H - Y(l[1])}px">${esc(l[2])}</div>`).join('\n')}
${L.nodes
  .map(([x, y, id, , ref, title, state, bad]) => {
    const href = `${SITE}/case/${id}?lang=${lang}${/^p\d/.test(id) ? '&phase=2' : ''}`
    return `<div class="name" style="left:${X(x)}px;bottom:${H - Y(y + HEAD)}px"><p class="t"><a href="${href}"><b class="${bad ? 'bad' : ''}">${id.toUpperCase()}</b> ${esc(title)}</a></p>${ref || state ? `<p class="s">${esc(state)}</p>` : ''}</div>`
  })
  .join('\n')}
</div>`

// Dây bắt đầu từ phần tử trong màn (v3.27): nền nằm dưới các màn nên phần dây trên màn phải vẽ lại thành lớp trên cùng của màn đó.
// Viền trắng, đường, chấm như JourneyView; 画面 cắt phần thừa ra ngoài.
const CH = 852 / K
const start = (d) => d.match(/-?[\d.]+/g).slice(0, 2).map(Number)
const drawn = new Set()
const wires = (x, y) => {
  const mine = L.dots.filter(([cx, cy]) => cx >= x && cx <= x + 200 && cy >= y && cy <= y + CH)
  if (!mine.length) return ''
  const lines = L.edges.filter(([d]) => mine.some(([cx, cy]) => Math.hypot(start(d)[0] - cx, start(d)[1] - cy) < 0.1))
  if (lines.length !== mine.length) throw new Error(`${mine.length} chấm nhưng ${lines.length} dây ở ${x},${y}`)
  mine.forEach((m) => drawn.add(String(m)))
  return `<svg xmlns="http://www.w3.org/2000/svg" width="393" height="852" viewBox="0 0 393 852" fill="none"><g transform="scale(${K}) translate(${-x} ${-y})" stroke-linecap="round" stroke-linejoin="round">${lines.map(([d]) => `<path d="${d}" stroke="#ffffff" stroke-width="5"/>`).join('')}${lines
    .map(([d, spine]) => `<path d="${d}" stroke="${spine ? '#858585' : '#b5b5b5'}" stroke-width="${spine ? 2 : 1.5}"/>`)
    .join('')}${mine.map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="3" fill="#0a0a0a" stroke="#ffffff" stroke-width="1.5"/>`).join('')}</g></svg>`
}

// [x, y, id, khoá, là màn nhắc lại, lỗi, tên, dây trên màn (SVG)] theo toạ độ trong Figma.
const spots = L.nodes.map(([x, y, id, key, ref, title, , bad]) => [X(x), Y(y + HEAD), id, key, ref, bad, title, wires(x, y + HEAD)])
writeFileSync(`${OUT}/wires.json`, JSON.stringify(Object.fromEntries(spots.filter((s) => !s[4] && s[7]).map((s) => [s[2], s[7]])))) // cho figma-audit
if (drawn.size !== L.dots.length) throw new Error(`Chỉ đặt được ${drawn.size}/${L.dots.length} chấm`)
writeFileSync(
  `${OUT}/board.html`,
  `<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:"Inter","Noto Sans JP",sans-serif;color:#0a0a0a;background:#fff}
.board{position:relative}
.board>*{position:absolute}
.intro{left:${X(56)}px;top:96px;width:2600px}
h1{font-size:72px;line-height:88px;font-weight:700}
.meta{font-size:28px;line-height:44px;color:#737373;margin-top:8px}
.cols{display:flex;gap:96px;margin-top:40px}
.cols>div{width:1200px}
h2{font-size:36px;line-height:52px;font-weight:600;white-space:nowrap}
.cols p{white-space:nowrap;font-size:26px;line-height:44px;margin-top:8px}
.box{white-space:nowrap;border-radius:${px(22)};background:#f5f5f5;border:2px solid #ebebeb;padding:${px(20)} ${px(28)}}
.box.bad{background:#fef2f2;border-color:#fbd5d5}
.box b{font-size:26px;line-height:40px;font-weight:600}
.box.bad b,.name .bad{color:#c10007}
.box span{font-size:24px;line-height:40px;color:#737373;margin-left:12px}
.lines{left:0;top:0}
.lane h2{display:inline-block}
.lane p{font-size:26px;line-height:40px;color:#525252;white-space:nowrap}
.act{width:${X(124) + 20}px;margin-left:-10px;word-break:auto-phrase;text-wrap:balance;font-size:22px;line-height:32px;color:#525252;text-align:center;padding-bottom:12px}
.name{width:393px;word-break:auto-phrase;padding-bottom:16px}
.name a{color:inherit;text-decoration:none}
.t{text-wrap:balance;font-size:26px;line-height:34px;font-weight:500}
.t b{font-size:22px;font-weight:600;color:#737373}
.s{font-size:20px;line-height:28px;color:#737373;white-space:nowrap;overflow:hidden}
.data{white-space:pre;font-size:12px}
</style></head><body>${board('ja')}${board('en')}<div class="piece data">${esc(JSON.stringify(spots))}</div></body></html>`,
)
console.log(version, date, count, 'màn,', W, 'x', H)

// Ngắt dòng theo cụm từ tiếng Nhật (Chromium làm được, công cụ nhập của Figma thì không): chốt chỗ xuống dòng thành <br>.
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: W, height: 2000 } })
await page.goto(`file://${OUT}/board.html`)
const html = await page.evaluate(() => {
  for (const el of document.querySelectorAll('.t, .act')) {
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
    const cuts = []
    let last = null
    while (w.nextNode()) {
      const t = w.currentNode
      for (let i = 0; i < t.length; i++) {
        const r = document.createRange()
        r.setStart(t, i)
        r.setEnd(t, i + 1)
        const b = r.getBoundingClientRect()
        if (!b.width) continue
        if (last !== null && b.top - last > 20) cuts.push([t, i])
        if (last === null || b.top - last > 20) last = b.top
      }
    }
    for (const [t, i] of cuts.reverse()) t.splitText(i).before(document.createElement('br'))
    el.style.whiteSpace = 'nowrap'
  }
  return document.documentElement.outerHTML
})
await browser.close()
writeFileSync(`${OUT}/board.html`, `<!DOCTYPE html>${html}`)
