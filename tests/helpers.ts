// Hàm đo dùng chung cho test màn điện thoại (đơn vị pt = px CSS, mở với zoom=real).
import { expect, type Page } from '@playwright/test'

export const TOL = 0.6

export async function openCase(page: Page, q: string) {
  await page.goto(`/case/${q}`)
  const ph = page.locator('[data-testid=phone]:visible')
  await ph.waitFor()
  return ph
}

/** Hộp của phần tử so với góc trên trái màn điện thoại. */
export async function rel(page: Page, sel: string) {
  return page
    .locator(`[data-testid=phone]:visible ${sel}`)
    .first()
    .evaluate((e) => {
      const p = e.closest('[data-testid=phone]')!.getBoundingClientRect()
      const r = e.getBoundingClientRect()
      return [r.x - p.x, r.y - p.y, r.width, r.height]
    })
}

export const near = (a: number[], b: number[], what: string) =>
  b.forEach((v, i) => expect(Math.abs(a[i] - v), `${what}[${i}] ${a[i]} so với ${v}`).toBeLessThanOrEqual(TOL))

/**
 * Mọi nút nhìn thấy trong điện thoại: cao từ 44 pt, và bấm thử 4 góc ô 44 × 44 quanh tâm (hoặc 2 góc của nút lớn hơn)
 * phải trúng chính nút đó, không bị nút khác lấn (hit44 của v2.29).
 */
export async function hit44(page: Page) {
  return page.evaluate(() => {
    const ph = [...document.querySelectorAll('[data-testid=phone]')].find((e) => (e as HTMLElement).offsetParent)!
    const out: string[] = []
    for (const b of ph.querySelectorAll<HTMLElement>('button,[role=button]')) {
      b.scrollIntoView({ block: 'center' })
      const r = b.getBoundingClientRect()
      if (!r.width || getComputedStyle(b).visibility === 'hidden') continue
      const cx = r.x + r.width / 2,
        cy = r.y + r.height / 2
      const top = document.elementFromPoint(cx, cy)
      if (!top || !b.contains(top)) continue // nút bị lớp phủ che: không bấm được, bỏ qua
      // Dòng bình luận live cao khoảng 30 pt là ngoại lệ có chủ đích (docs/01 3c.1, v2.11).
      if (b.dataset.hit === 'row') continue
      // Ô video lớn: chỉ cần tâm bấm được (màn ngang 1 người, phần viền đen của ô nằm dưới cột bình luận như v2.29).
      if (b.dataset.hit === 'area') continue
      const name = b.getAttribute('aria-label') || b.textContent || '?'
      // Chip bấm được (v2.29): hình 20 pt, vùng bấm 44 pt vô hình dịch xuống 5 pt; đo 2 đầu trên dưới của vùng đó.
      if (b.dataset.hit === 'chip') {
        for (const y of [cy + 5 - 20, cy + 5 + 20]) {
          const h = document.elementFromPoint(cx, y)
          if (!h || !b.contains(h)) out.push(`${name} chip hụt y${Math.round(y - r.y)} trúng ${h?.closest('button')?.textContent || h?.tagName}`)
        }
        continue
      }
      // Thanh nắm của sheet được nhỏ hơn về hình (docs/01 3c.1), vùng kéo vẫn 44.
      if (r.height < 43.5 && b.dataset.testid !== 'grab') out.push(`${name} cao ${r.height.toFixed(1)}`)
      const d = 21
      const pts =
        r.width >= 44 && r.height >= 44
          ? // Lùi 7 pt vào trong: góc bo (ô video 8, thẻ ghim 18, nút và tab tròn hẳn 22) không tính là vùng bấm.
            [[r.x + 7, r.y + 7], [r.right - 7, r.bottom - 7], [r.x + 7, r.bottom - 7], [r.right - 7, r.y + 7]]
          : [[cx - d, cy - d], [cx + d, cy + d], [cx - d, cy + d], [cx + d, cy - d]]
      for (const [x, y] of pts) {
        const h = document.elementFromPoint(x, y)
        if (!h || !b.contains(h)) {
          out.push(`${name} hụt (${Math.round(x - r.x)},${Math.round(y - r.y)}) trúng ${h?.closest('button')?.textContent || h?.tagName}`)
          break
        }
      }
    }
    return out
  })
}
