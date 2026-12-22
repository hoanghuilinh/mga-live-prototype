// Xuất mọi màn điện thoại thành HTML tự chứa (CSS, ảnh, font nhúng sẵn) để đưa sang Figma dưới dạng layer thật (v3.22).
// Quy trình đầy đủ, cách giữ bình luận của khách khi đồng bộ lại: docs/07_FIGMA_SYNC.md.
// Chạy: pnpm build && pnpm exec next start -p 3300, rồi
//   BASE=http://localhost:3300 OUT=<thư mục tạm> node scripts/figma-export.mjs [id ...]
// Ra <OUT>/<ja|en>-<số>.html (tối đa 20 màn mỗi tệp, mỗi màn là một .screen) và <OUT>/manifest.json.
// Tự kiểm: vẽ lại từng màn từ HTML đã xuất rồi so điểm ảnh với màn thật (viền lệch nửa điểm và khung video đang chạy tạo ra tới 6%).
import { chromium } from '@playwright/test'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { SHOTS } from './journey-shots.mjs'

const BASE = process.env.BASE ?? 'http://localhost:3300'
const OUT = process.env.OUT
if (!OUT) throw new Error('Thiếu OUT')
mkdirSync(OUT, { recursive: true })
const data = JSON.parse(readFileSync(new URL('../src/data/legacy-content.json', import.meta.url), 'utf8'))
const only = process.argv.slice(2)
const ids = Object.keys(data.cases).filter((id) => !data.cases[id].doc && (!only.length || only.includes(id)))
const FLAT = '[data-testid=device] > [aria-hidden]{display:none!important}[data-testid=phone]{border-radius:0!important}[data-testid=home-indicator]{display:none!important}'
const STILL = '*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}'

const browser = await chromium.launch()
const cache = new Map()
/** Tải một tệp của trang thành data URI (mỗi tệp một lần). */
async function uri(page, url) {
  if (!cache.has(url)) {
    const r = await page.request.get(url)
    if (!r.ok()) throw new Error(`${r.status()} ${url}`)
    cache.set(url, `data:${r.headers()['content-type'].split(';')[0]};base64,${(await r.body()).toString('base64')}`)
  }
  return cache.get(url)
}

async function capture(page, lang, id) {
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
      await (st.testid ? ph.getByTestId(st.testid).first() : scope.getByRole('button', { name: st[lang], exact: true })).click()
      await page.waitForTimeout(500)
    }
  }
  await page.waitForTimeout(shot?.wait ?? 1800)
  if (shot?.see) {
    const see = shot.see
    const mark = see.testid ? ph.getByTestId(see.testid).first() : see.slot ? ph.locator(`[data-slot=${see.slot}]`).first() : ph.getByText(see[lang]).first()
    if (!(await mark.isVisible())) throw new Error(`${id} (${lang}): không thấy dấu hiệu màn ${JSON.stringify(see)}`)
  }
  // Đưa điện thoại về toạ độ nguyên để ảnh so sánh không lệch nửa điểm.
  await ph.evaluate((el) => {
    const r = el.getBoundingClientRect()
    el.style.translate = `${Math.round(r.left) - r.left}px ${Math.round(r.top) - r.top}px`
  })
  // Lấy HTML trước, chụp ngay sau: bình luận mẫu chạy liên tục nên hai việc phải sát nhau.
  const html = await ph.evaluate(async (el) => {
    const abs = (u) => new URL(u, location.href).href
    // Chỗ xuống dòng thật của từng đoạn chữ (đọc trước khi sửa bản sao): Figma không biết ngắt dòng theo cụm từ tiếng Nhật.
    const texts = (root) => {
      const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
      const out = []
      while (w.nextNode()) out.push(w.currentNode)
      return out
    }
    let prev = null
    const wraps = texts(el).map((t) => {
      const cs = getComputedStyle(t.parentElement)
      const near = prev && t.previousSibling === prev.t ? prev.last : null // hai đoạn chữ liền nhau trong cùng một thẻ
      prev = { t, last: null }
      if (t.data.trim().length < 2 || cs.textOverflow === 'ellipsis') return null
      const range = document.createRange()
      const cut = []
      let last = near
      for (let i = 0; i < t.length; i++) {
        range.setStart(t, i)
        range.setEnd(t, i + 1)
        const r = [...range.getClientRects()].find((x) => x.width > 0)
        if (!r) continue
        if (last && r.top - last.top > last.height * 0.6 && r.left < last.left) cut.push(i)
        last = r
      }
      prev.last = last
      return cut
    })
    const src = [el, ...el.querySelectorAll('*')]
    const copy = el.cloneNode(true)
    const dst = [copy, ...copy.querySelectorAll('*')]
    const copies = texts(copy)
    wraps.forEach((cut, i) => {
      if (!cut) return
      const t = copies[i]
      // Chữ một dòng: khoá không cho Figma tự xuống dòng (chữ của Figma rộng hơn trình duyệt chút ít).
      if (!cut.length) {
        if (t.parentElement.childNodes.length === 1) t.parentElement.style.whiteSpace = 'nowrap'
        else {
          const one = document.createElement('span')
          one.style.whiteSpace = 'nowrap'
          t.replaceWith(one)
          one.append(t)
        }
        return
      }
      const box = document.createElement('span')
      if (cut[0] === 0) t.before(document.createElement('br'))
      ;[...new Set([0, ...cut])].forEach((from, k, all) => {
        if (k) box.append(document.createElement('br'))
        box.append(t.data.slice(from, all[k + 1]).trim())
      })
      box.style.whiteSpace = 'nowrap'
      t.replaceWith(box)
    })
    for (const [i, s] of src.entries()) {
      const d = dst[i]
      // Hoạt ảnh đang chạy hoặc đã dừng ở khung cuối: chốt giá trị đang thấy.
      if (s.getAnimations?.().length) {
        const c = getComputedStyle(s)
        for (const k of ['opacity', 'transform', 'translate', 'scale', 'rotate', 'background-color', 'clip-path']) d.style.setProperty(k, c.getPropertyValue(k), 'important')
      }
      // Video thành ảnh của khung hình đang thấy, đặt đúng vùng hình (contain); sọc chéo thành ảnh (Figma không có gradient lặp).
      if (s.tagName === 'VIDEO') {
        const c = document.createElement('canvas')
        c.width = s.videoWidth
        c.height = s.videoHeight
        c.getContext('2d').drawImage(s, 0, 0)
        const k = Math.min(s.offsetWidth / c.width, s.offsetHeight / c.height)
        const [vw, vh] = [c.width * k, c.height * k]
        const pic = document.createElement('div')
        pic.style.cssText = `position:absolute;left:${(s.offsetWidth - vw) / 2}px;top:${(s.offsetHeight - vh) / 2}px;width:${vw}px;height:${vh}px;background:url(${c.toDataURL('image/webp', 0.9)}) center/cover`
        d.replaceWith(pic)
        continue
      }
      // Figma chỉ có blur, không có brightness, grayscale, saturate: tính sẵn vào ảnh nền (kể cả bộ lọc của thẻ cha).
      const tone = (n) => getComputedStyle(n).filter.match(/(?:brightness|grayscale|saturate)\([^)]+\)/g)
      if (tone(s)) d.style.setProperty('filter', getComputedStyle(s).filter.match(/blur\([^)]+\)/)?.[0] ?? 'none', 'important')
      const bg = getComputedStyle(s).backgroundImage.match(/^url\("([^"]+)"\)$/)?.[1]
      const tones = []
      if (bg) for (let n = s; n && n !== el.parentElement; n = n.parentElement) tones.push(...(tone(n) ?? []))
      if (tones.length) {
        const im = new Image()
        im.src = bg
        await im.decode()
        const c = document.createElement('canvas')
        c.width = im.naturalWidth
        c.height = im.naturalHeight
        const x = c.getContext('2d')
        x.filter = tones.join(' ')
        x.drawImage(im, 0, 0)
        d.style.setProperty('background-image', `url(${c.toDataURL('image/webp', 0.9)})`, 'important')
      }
      if (getComputedStyle(s).backgroundImage.startsWith('repeating-linear-gradient')) {
        const [c1, c2] = [...getComputedStyle(s).backgroundImage.matchAll(/(?:lab|oklab|oklch|rgba?)\([^)]+\)/g)].map((m) => m[0]).filter((v, k, all) => all.indexOf(v) === k)
        const c = document.createElement('canvas')
        c.width = s.offsetWidth * 3
        c.height = s.offsetHeight * 3
        const x = c.getContext('2d')
        x.scale(3, 3)
        x.fillStyle = c1
        x.fillRect(0, 0, c.width, c.height)
        x.strokeStyle = c2
        x.lineWidth = 9.552
        for (let t = 14.328; t < c.width + c.height; t += 19.104) {
          const e = t * Math.SQRT2
          x.beginPath()
          x.moveTo(e + 20, -20)
          x.lineTo(-20, e + 20)
          x.stroke()
        }
        d.style.setProperty('background', `url(${c.toDataURL('image/png')}) center/cover`, 'important')
      }
      if (s.tagName === 'INPUT') d.setAttribute('value', s.value)
      if (s.tagName === 'TEXTAREA') d.textContent = s.value
      if (s.tagName === 'IMG') {
        d.setAttribute('src', abs(s.currentSrc || s.src))
        d.removeAttribute('srcset')
        d.removeAttribute('loading')
      }
      // Figma không nhận mask-image: danh sách bình luận mờ dần ở đầu được đổi thành độ mờ của từng dòng.
      const mask = getComputedStyle(s).maskImage
      if (mask !== 'none') {
        d.style.setProperty('mask-image', 'none', 'important')
        const stops = [...mask.matchAll(/rgba?\(([^)]+)\) ([\d.]+)px/g)].map((m) => [Number(m[2]), Number(m[1].split(/[ ,/]+/)[3] ?? 1)])
        if (/^linear-gradient\((to bottom|rgba?\()/.test(mask) && stops.length > 1) {
          let box = s
          while (box.children.length === 1) box = box.children[0]
          const top = s.getBoundingClientRect().top
          for (const row of box.children) {
            const r = row.getBoundingClientRect()
            const y = r.top + r.height / 2 - top
            const k = stops.findIndex(([at]) => at >= y)
            const v = k < 0 ? 1 : k === 0 ? stops[0][1] : stops[k - 1][1] + ((stops[k][1] - stops[k - 1][1]) * (y - stops[k - 1][0])) / (stops[k][0] - stops[k - 1][0])
            const own = Number(getComputedStyle(row).opacity)
            if (v < 1) dst[src.indexOf(row)].style.setProperty('opacity', String(Math.round(v * own * 100) / 100), 'important')
          }
        }
      }
      if (s.scrollTop) d.setAttribute('data-scroll', s.scrollTop)
      d.removeAttribute('autofocus')
    }
    copy.querySelectorAll('script').forEach((s) => s.remove())
    copy.style.left = copy.style.top = '0px'
    copy.style.translate = 'none'
    return copy.outerHTML
  })
  const png = await page.screenshot({ clip: await ph.boundingBox() })
  const env = await page.evaluate(() => ({ html: document.documentElement.className, body: document.body.className, css: [...document.styleSheets].map((s) => s.href).filter(Boolean) }))
  return { html, png, env }
}

/** Phần nào của trang đã tải font nào: chỉ nhúng những bộ chữ thật sự dùng. */
async function css(page, hrefs) {
  let out = ''
  for (const h of hrefs) {
    const text = await (await page.request.get(h)).text()
    out += text.replace(/url\((["']?)(?!data:)([^"')]+)\1\)/g, (_, __, u) => `url("${new URL(u, h).href}")`)
  }
  return out
}
async function embed(page, html, sheet) {
  // @font-face: thử tải bằng chính trang đích, chỉ giữ bộ có chữ của các màn trong tệp.
  const need = new Set([...html.replace(/<[^>]+>/g, (t) => (t.match(/(?:value|placeholder)="[^"]*"/g) ?? []).join(''))].map((c) => c.codePointAt(0)))
  const parts = sheet.split(/(?=@font-face)/)
  const faces = []
  let rest = ''
  for (const p of parts) {
    const m = p.match(/^@font-face\s*\{[^}]*\}/)
    if (!m) {
      rest += p
      continue
    }
    rest += p.slice(m[0].length)
    const range = m[0].match(/unicode-range:([^;}]+)/i)?.[1]
    const hit =
      !range ||
      range.split(',').some((r) => {
        const x = r.trim().replace(/^U\+/i, '')
        const [a, b] = x.includes('?') ? [x.replace(/\?/g, '0'), x.replace(/\?/g, 'F')] : x.split('-')
        const lo = parseInt(a, 16)
        const hi = parseInt(b ?? a, 16)
        for (const c of need) if (c >= lo && c <= hi) return true
        return false
      })
    if (hit) faces.push(m[0])
  }
  const fill = async (text) => {
    for (const u of new Set(text.replaceAll('&quot;', '"').match(/https?:\/\/localhost:\d+\/[^"')\s\\]+/g) ?? [])) text = text.replaceAll(u, await uri(page, u))
    return text
  }
  const style = await fill(`${faces.join('\n')}${rest}`)
  // Chỉ thay đường dẫn trong style và src; tên class như bg-[url(/assets/…)] phải giữ nguyên để khớp với CSS.
  let out = ''
  for (const part of html.split(/( (?:style|src)="[^"]*")/)) {
    if (!/^ (style|src)=/.test(part)) {
      out += part
      continue
    }
    const full = part.replace(/(url\((?:&quot;|["'])?|src=")(\/(?!\/)[^"'&)]+)/g, (_, a, u) => a + BASE + u)
    out += await fill(full)
  }
  return `<style>${style}${FLAT}${STILL}body{margin:0;background:#fff}.sheet{display:flex;flex-wrap:wrap;gap:80px;width:2285px}.screen{position:relative;flex:none;width:393px;height:852px;overflow:hidden}</style>${out}`
}

const manifest = []
await Promise.all(
  ['ja', 'en'].map(async (lang) => {
    const ctx = await browser.newContext({ viewport: { width: 1600, height: 1200 }, reducedMotion: 'reduce' })
    const page = await ctx.newPage()
    const got = []
    // 3 trang cùng lúc cho mỗi ngôn ngữ; giữ thứ tự màn.
    let next = 0
    const pages = [page, await ctx.newPage(), await ctx.newPage()]
    await Promise.all(
      pages.map(async (pg) => {
        while (next < ids.length) {
          const i = next++
          got[i] = { id: ids[i], ...(await capture(pg, lang, ids[i])) }
        }
      }),
    )
    const sheet = await css(page, got[0].env.css)
    const view = await ctx.newPage()
    await view.setViewportSize({ width: 2400, height: 4000 })
    for (let i = 0, n = 1; i < got.length; i += 20, n++) {
      const part = got.slice(i, i + 20)
      const body = part.map((g) => `<div class="screen" id="${g.id}" data-name="${g.id}">${g.html}</div>`).join('\n')
      const file = `${lang}-${n}.html`
      writeFileSync(`${OUT}/${file}`, `<!DOCTYPE html><html lang="${lang}" class="${got[0].env.html}"><head><meta charset="utf-8"></head><body class="${got[0].env.body}">${(await embed(page, `<div class="sheet">${body}</div>`, sheet))}</body></html>`)
      await view.goto(`file://${OUT}/${file}`)
      await view.evaluate(() => document.fonts.ready)
      for (const g of part) {
        const again = await view.locator(`#${g.id}`).screenshot()
        const diff = await view.evaluate(
          async ([a, b]) => {
            const px = async (s) => {
              const im = await createImageBitmap(await (await fetch(`data:image/png;base64,${s}`)).blob())
              // Thu nhỏ 3 lần trước khi so: khác nhau ở mép chữ không tính.
              const c = new OffscreenCanvas(131, 284)
              const x = c.getContext('2d')
              x.imageSmoothingQuality = 'high'
              x.drawImage(im, 0, 0, 131, 284)
              return x.getImageData(0, 0, 131, 284).data
            }
            const [p, q] = [await px(a), await px(b)]
            let bad = 0
            for (let k = 0; k < p.length; k += 4) if (Math.abs(p[k] - q[k]) + Math.abs(p[k + 1] - q[k + 1]) + Math.abs(p[k + 2] - q[k + 2]) > 60) bad++
            return bad / (131 * 284)
          },
          [g.png.toString('base64'), again.toString('base64')],
        )
        writeFileSync(`${OUT}/${lang}-${g.id}.png`, g.png)
        if (diff > 0.07) writeFileSync(`${OUT}/${lang}-${g.id}.redraw.png`, again)
        manifest.push({ lang, id: g.id, file, diff: Number((diff * 100).toFixed(2)) })
      }
    }
  }),
)

// Sơ đồ: đọc thẳng từ trang Toàn cảnh luồng (mở hết nhánh, chữ tiếng Nhật) để Figma xếp màn đúng như trang web.
const map = await browser.newPage({ viewport: { width: 1600, height: 1000 }, reducedMotion: 'reduce' })
await map.goto(`${BASE}/journey?phase=2&open=all`)
await map.waitForTimeout(1500)
const layout = await map.evaluate(() => {
  const w = document.querySelector('[data-testid=j-world]')
  const q = (s) => [...w.querySelectorAll(s)]
  const at = (e) => [parseFloat(e.style.left), parseFloat(e.style.top)]
  return {
    size: [w.offsetWidth, w.offsetHeight],
    lanes: q('[data-testid=j-lane]').map((e) => [...at(e), e.querySelector('h2').textContent, e.children[1].textContent, e.querySelector('p').textContent]),
    boxes: q('[data-testid=j-region]').map((e) => [...at(e), parseFloat(e.style.width), parseFloat(e.style.height), e.querySelector('h3').textContent, e.querySelector('header span').textContent, e.className.includes('destructive') ? 1 : 0]),
    edges: q('path[data-edge]').map((e) => [e.getAttribute('d'), e.getAttribute('stroke-width') === '2' ? 1 : 0, e.hasAttribute('marker-end') ? 1 : 0]),
    labels: q('[data-label]').map((e) => [...at(e), e.textContent]),
    chips: q('[data-testid=j-chip]').map((e) => [...at(e), e.offsetWidth, e.querySelector('span').textContent, e.className.includes('text-destructive') ? 1 : 0]),
    nodes: q('[data-node]').map((e) => {
      const head = e.firstElementChild
      return [...at(e), e.dataset.id, e.dataset.node, e.dataset.testid === 'j-ref' ? 1 : 0, head.querySelector('b + span').textContent, head.children[1]?.textContent ?? '', head.querySelector('b').className.includes('destructive') ? 1 : 0]
    }),
  }
})
writeFileSync(`${OUT}/layout.json`, JSON.stringify(layout))
await browser.close()
writeFileSync(`${OUT}/manifest.json`, JSON.stringify(manifest, null, 1))
const off = manifest.filter((m) => m.diff > 7)
console.log(`${manifest.length} màn, ${off.length} màn lệch quá 7%:`, off.map((m) => `${m.lang}/${m.id} ${m.diff}%`).join(', '))
