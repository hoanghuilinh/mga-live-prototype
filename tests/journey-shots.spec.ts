// v3.11 (Linh gửi ảnh): ảnh Toàn cảnh luồng phải đúng tên màn (E4 là hộp thoại cập nhật app, E3 là lỗi khi lên sóng...).
// Trước đây mọi ảnh chụp ở giây 1,8 khi mở case, không bấm gì, nên 14 màn cần bấm hoặc cần chờ sự kiện bị chụp sai.
// Cách chụp từng màn nằm ở scripts/journey-shots.mjs; script chụp tự dừng khi không thấy dấu hiệu màn.
import { test, expect } from '@playwright/test'
import { CASES } from '../src/cases/registry'
import { SHOTS, FIRST_FRAME } from '../scripts/journey-shots.mjs'

type Step = { ja?: string; en?: string; within?: string; testid?: string }
type Shot = { steps?: Step[]; wait?: number; see: { en?: string; testid?: string; slot?: string } }
const shots = SHOTS as Record<string, Shot>

test('mọi case có diễn biến sau giây 1,8 đều đã có cách chụp riêng hoặc được soát là ảnh đầu đúng tên màn', () => {
  const late = Object.entries(CASES)
    .filter(([, c]) => !c.doc && c.timeline.some((t) => t.at * 1000 > 1800))
    .map(([id]) => id)
  const missing = late.filter((id) => !shots[id] && !(FIRST_FRAME as Record<string, string>)[id])
  expect(missing, 'thêm vào SHOTS (kèm dấu hiệu see) hoặc FIRST_FRAME (kèm lý do) trong scripts/journey-shots.mjs').toEqual([])
  for (const [id, s] of Object.entries(shots)) expect(s.see, `${id} thiếu dấu hiệu see`).toBeTruthy()
})

for (const [id, shot] of Object.entries(shots)) {
  test(`cách chụp ${id.toUpperCase()} đưa tới đúng màn (English)`, async ({ page }) => {
    const phase = /^p\d/.test(id) ? 2 : 1
    await page.goto(`/case/${id}?lang=en&dev=ios&or=port&phase=${phase}&zoom=real`)
    const ph = page.locator('[data-testid=phone]:visible')
    await ph.waitFor()
    if (shot.steps) {
      await page.waitForTimeout(1200)
      for (const st of shot.steps) {
        const scope = st.within === 'alertdialog' ? ph.getByRole('alertdialog') : st.within ? ph.getByTestId(st.within) : ph
        const btn = st.testid ? ph.getByTestId(st.testid).first() : scope.getByRole('button', { name: st.en, exact: true })
        await btn.click()
        await page.waitForTimeout(500)
      }
    }
    await page.waitForTimeout(shot.wait ?? 1800)
    const see = shot.see
    const mark = see.testid ? ph.getByTestId(see.testid).first() : see.slot ? ph.locator(`[data-slot=${see.slot}]`).first() : ph.getByText(see.en!).first()
    await expect(mark).toBeVisible({ timeout: 1 })
  })
}
