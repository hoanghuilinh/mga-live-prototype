// Mở một case ở đúng thời điểm cần chụp (v3.23). Dùng chung cho ảnh Toàn cảnh luồng (journey-capture) và file Figma (figma-export):
// cùng một cách mở nên số người xem, giờ phát, giây đếm ngược và khung hình video luôn giống nhau giữa hai nơi và giữa các lần chạy.
import { SHOTS } from './journey-shots.mjs'

const FLAT = '[data-testid=device] > [aria-hidden]{display:none!important}[data-testid=phone]{border-radius:0!important}[data-testid=home-indicator]{display:none!important}'
const START = new Date('2026-11-10T12:02:00Z') // 21:02 giờ Nhật, khớp đồng hồ trên máy
const VIDEO_AT = 1.5 // giây của video mẫu

/** Trả về điện thoại (locator) trong một trang mới; chụp xong thì đóng bằng ph.page().context().close(). */
export async function openCase(browser, base, lang, id, scale = 1) {
  // Đồng hồ giả: thời gian của trang chỉ chạy khi gọi runFor, không phụ thuộc máy nhanh hay chậm.
  // Mỗi case một context: Playwright dùng chung một đồng hồ cho cả context, các case chạy song song sẽ đẩy giờ của nhau.
  const ctx = await browser.newContext({ viewport: { width: 1601, height: 1200 }, deviceScaleFactor: scale, reducedMotion: 'reduce' })
  const page = await ctx.newPage()
  await page.clock.install({ time: START })
  await page.clock.pauseAt(new Date(START.getTime() + 1000))
  const phase = /^p\d/.test(id) ? 2 : 1
  await page.goto(`${base}/case/${id}?lang=${lang}&dev=ios&or=port&phase=${phase}&zoom=real`, { waitUntil: 'networkidle' })
  const ph = page.locator('[data-testid=phone]:visible')
  // React cũng cần đồng hồ để hiện trang: nhích từng 20 ms tới khi thấy điện thoại.
  for (let i = 0; !(await ph.isVisible()); i++) {
    if (i > 200) throw new Error(`${id} (${lang}): trang không hiện điện thoại`)
    await page.clock.runFor(20)
    await page.waitForTimeout(20)
  }
  await page.addStyleTag({ content: FLAT })
  const run = async (ms) => {
    await page.clock.runFor(ms)
    await page.waitForTimeout(30) // React vẽ xong
  }
  const shot = SHOTS[id]
  if (shot?.steps) {
    await run(1200)
    for (const st of shot.steps) {
      let scope = ph
      if (st.within === 'alertdialog') scope = ph.getByRole('alertdialog')
      else if (st.within) scope = ph.getByTestId(st.within)
      await (st.testid ? ph.getByTestId(st.testid).first() : scope.getByRole('button', { name: st[lang], exact: true })).click()
      await run(500)
    }
  }
  await run(shot?.wait ?? 1800)
  await page.waitForTimeout(350) // chuyển động CSS và ảnh chạy theo giờ thật
  // Dấu hiệu bắt buộc của màn: thiếu thì dừng, không ghi ảnh sai tên màn (v3.11).
  if (shot?.see) {
    const see = shot.see
    const mark = see.testid ? ph.getByTestId(see.testid).first() : see.slot ? ph.locator(`[data-slot=${see.slot}]`).first() : ph.getByText(see[lang]).first()
    if (!(await mark.isVisible())) throw new Error(`${id} (${lang}): không thấy dấu hiệu màn ${JSON.stringify(see)}`)
  }
  await ph.evaluate(async (el, at) => {
    // Bề rộng cửa sổ 1601 để điện thoại nằm đúng điểm nguyên; lệch nửa điểm thì mép ảnh lẫn màu nền trang (dịch bằng translate không hết).
    const r = el.getBoundingClientRect()
    if (r.left % 1 || r.top % 1) throw new Error(`điện thoại nằm lệch nửa điểm: ${r.left}, ${r.top}`)
    for (const v of el.querySelectorAll('video')) {
      v.pause()
      const seeked = new Promise((done) => v.addEventListener('seeked', done, { once: true }))
      v.currentTime = at
      await seeked
      // Thay video bằng ảnh tĩnh của đúng khung hình đó: máy bận thì trình duyệt còn hiện khung cũ lúc chụp (A18, v3.23).
      const still = document.createElement('canvas')
      still.width = v.videoWidth
      still.height = v.videoHeight
      still.getContext('2d').drawImage(v, 0, 0)
      still.className = v.className
      still.style.cssText = v.style.cssText
      v.replaceWith(still)
    }
  }, VIDEO_AT)
  await page.waitForTimeout(80)
  return ph
}
