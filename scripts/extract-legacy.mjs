// Trích dữ liệu trình bày từ bản v2.29 (chỉ đọc legacy/) ra src/data/legacy-content.json.
// Chạy lại khi cần: node scripts/extract-legacy.mjs
// Gồm: nhóm case (VI/JA), bảng phase 2 (P2SWAP/P2AFTER/P2BEFORE), tên thành viên (MEM),
// từng case: tiêu đề, cách thử, tóm tắt j, diễn biến tl, ghi chú n (VI + JA_TXT), và case nào có chiều ngang.
import { chromium } from '@playwright/test'
import { writeFileSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import path from 'node:path'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const legacy = pathToFileURL(path.join(root, 'legacy/mga-live-multihost_v2.29.html')).href

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })
await page.goto(legacy, { waitUntil: 'networkidle' })
const out = await page.evaluate(() => {
  const r = {
    groups: G.map((g, gi) => ({ vi: g.g, ja: JA_TXT['g' + gi], proposals: g.g === PROP_G, ids: g.c.map((c) => c.id) })),
    p2swap: P2SWAP,
    p2after: P2AFTER,
    p2before: P2BEFORE,
    members: MEM,
    cases: {},
  }
  for (const c of CASES) {
    const k = c.id
    r.cases[k] = {
      id: k,
      title: { vi: c.title, ja: JA_TXT[k + '.title'] },
      try: c.try ? { vi: c.try, ja: JA_TXT[k + '.try'] } : null,
      summary: c.j || null,
      timeline: (c.tl || []).map((x, i) => ({ at: x[0], vi: x[1], ja: JA_TXT[k + '.tl' + i] })),
      notes: (c.n || []).map((x, i) => ({ kind: x[0], vi: x[1], ja: JA_TXT[k + '.n' + i], ref: x[2] ?? null })),
      doc: c.doc || null,
      landscape: false,
    }
  }
  for (const c of CASES) {
    if (c.doc) continue
    PHASE = /^p\d/.test(c.id) ? 2 : 1
    loadCase(c.id, false)
    r.cases[c.id].landscape = !document.querySelector('input[name="or"][value="land"]').disabled
  }
  return r
})
await browser.close()

const missing = Object.values(out.cases).flatMap((c) => [
  !c.title.ja && `${c.id}.title`,
  c.try && !c.try.ja && `${c.id}.try`,
  ...c.notes.map((n, i) => !n.ja && `${c.id}.n${i}`),
  ...c.timeline.map((t, i) => !t.ja && `${c.id}.tl${i}`),
]).filter(Boolean)
if (missing.length) throw new Error('Thiếu chữ tiếng Nhật: ' + missing.join(', '))

writeFileSync(path.join(root, 'src/data/legacy-content.json'), JSON.stringify(out, null, 1) + '\n')
console.log(`OK: ${Object.keys(out.cases).length} trang, ${out.groups.length} nhóm`)
