// Đo vị trí phần tử bấm được trên từng màn, cho dây nối từ đúng phần tử ở Toàn cảnh luồng (/journey, v3.27).
// Mở màn bằng openCase như lúc chụp ảnh, nên vị trí khớp ảnh trong public/journey. Chạy lại mỗi khi chụp lại ảnh:
//   pnpm build && pnpm exec next start -p 3300, rồi BASE=http://localhost:3300 node scripts/journey-taps.mjs
// Ghi src/data/journey-taps.json: { ja|en: { "<màn>.<phần tử>": [x, y, rộng, cao, bo góc] } }, đơn vị pt của máy 393 × 852.
// CHECK=1: không ghi file, bấm thử từng phần tử và in ra màn hiện sau đó.
import { chromium } from '@playwright/test'
import { writeFileSync } from 'node:fs'
import { openCase } from './phone-open.mjs'

const btn = (ja, en) => (ph, lang) => ph.getByRole('button', { name: lang === 'ja' ? ja : en, exact: true }).first()
const id = (t, n = 0) => (ph) => (n < 0 ? ph.getByTestId(t).last() : ph.getByTestId(t).nth(n))

export const TAPS = {
  'a1.join': btn('入場する', 'Join'),
  'a1.start': btn('配信を開始する', 'Go Live'),
  // Vùng bấm gồm cả nhãn và lề trong suốt; đo hình tròn có icon để dây chạm đúng nút nhìn thấy.
  'a2.cam': (ph, lang) => btn('カメラ', 'Camera')(ph, lang).locator('span').first(),
  'a2.set': btn('設定する', 'Set'),
  'a2.go': btn('配信する', 'Stream'),
  'a4.pick': btn('カメラロールから写真・動画を選択', 'Select a photo or video from your Camera Roll'),
  'a8.end': id('end'),
  'a8.media': id('media-btn'),
  'a8.comment': id('comment', -1),
  // Nút X phía sau hộp thoại cũng có tên 配信を終了, nên phải tìm trong hộp thoại.
  'a12.ok': (ph, lang) => ph.getByRole('alertdialog').getByRole('button', { name: lang === 'ja' ? '配信を終了' : 'End stream', exact: true }),
  'a17.item': id('media-item', 1),
  'a18.go': id('share-start'),
  'b1.go': id('viewer-go'),
  'c2.invite': btn('ステージに招待する', 'Invite to stage'),
  'd1.join': btn('入場する', 'Join'),
  'd4.ok': id('inv-accept'),
  'd8.ok': btn('退出する', 'Leave Room'),
  'p12.start': btn('配信を開始する', 'Go Live'),
  'p14.end': id('end'),
  'p14.comment': id('comment', -1),
  'p14.parts': id('parts-btn'),
  'p16.search': (ph) => ph.getByTestId('vq').locator('xpath=..'),
  'p21.go': btn('配信する', 'Stream'),
  'p26.req': id('req-btn'),
  'p26.share': id('share-btn'),
  'p26.comment': id('comment', -1),
  'p26.input': id('comment-input'),
}

/** Khung phần tử trong hệ tọa độ của máy (pt). */
export async function measure(ph, lang, key) {
  const el = TAPS[key](ph, lang)
  // Phần tử phải nằm trên cùng (không bị hộp thoại hay lớp phủ che), nếu không là chỉ nhầm chỗ.
  const top = await el.evaluate((e) => {
    const b = e.getBoundingClientRect()
    return e.contains(document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2))
  })
  if (!top) throw new Error('phần tử bị che')
  const [a, p, r] = await Promise.all([el.boundingBox({ timeout: 4000 }), ph.boundingBox(), el.evaluate((e) => parseFloat(getComputedStyle(e).borderTopLeftRadius) || 0)])
  const n = (v) => Math.round(v * 10) / 10
  // Dòng bình luận xếp sát nhau: khoanh thấp hơn 4 pt mỗi phía để không cắt chữ dòng bên cạnh. Bo góc tối thiểu 10 pt.
  const cut = key.endsWith('.comment') ? 4 : 0
  const h = a.height - cut * 2
  const side = cut ? 3 : 0 // chấm đầu dây không đè lên chữ đầu dòng
  return [n(a.x - p.x - side), n(a.y - p.y + cut), n(a.width + side * 2), n(h), n(Math.min(Math.max(r, 10), h / 2))]
}

async function main() {
  const BASE = process.env.BASE ?? 'http://localhost:3300'
  const check = !!process.env.CHECK
  const screens = [...new Set(Object.keys(TAPS).map((k) => k.split('.')[0]))]
  const jobs = ['ja', 'en'].flatMap((lang) => screens.map((s) => [lang, s]))
  const out = { ja: {}, en: {} }
  const errors = []
  const browser = await chromium.launch()
  await Promise.all(
    Array.from({ length: 5 }, async () => {
      for (let job = jobs.shift(); job; job = jobs.shift()) {
        const [lang, s] = job
        for (const key of Object.keys(TAPS).filter((k) => k.startsWith(s + '.'))) {
          let ph
          try {
            ph = await openCase(browser, BASE, lang, s, 1)
            if (!check) out[lang][key] = await measure(ph, lang, key)
            else if (lang === 'ja') {
              await TAPS[key](ph, lang).click({ timeout: 4000 })
              for (let i = 0; i < 12; i++) await ph.page().clock.runFor(100)
              await ph.page().waitForTimeout(200)
              const seen = await ph.evaluate((el) => [...new Set([...el.querySelectorAll('[data-testid^=screen-],[role=dialog],[role=alertdialog],[data-testid=countdown],[data-testid=pv-chip]')].map((e) => e.dataset.testid ?? e.getAttribute('role') + ': ' + e.textContent.slice(0, 40)))].join(' | '))
              console.log(key, '=>', seen)
            }
          } catch (e) {
            errors.push(`${lang} ${key}: ${e.message.split('\n')[0]}`)
          }
          await ph?.page().context().close()
        }
      }
    }),
  )
  await browser.close()
  if (errors.length) {
    console.error(errors.join('\n'))
    process.exit(1)
  }
  if (!check) {
    const line = (l) => Object.keys(TAPS).map((k) => `    ${JSON.stringify(k)}: ${JSON.stringify(out[l][k])}`).join(',\n')
    writeFileSync('src/data/journey-taps.json', `{\n  "ja": {\n${line('ja')}\n  },\n  "en": {\n${line('en')}\n  }\n}\n`)
    console.log('xong:', Object.keys(TAPS).length * 2, 'phần tử')
  }
}

// Test chỉ mượn TAPS và measure; chạy trực tiếp mới đo.
if (process.argv[1]?.endsWith('journey-taps.mjs')) main()
