// Bố cục màn live. Số gốc của v2.29 viết ở hệ 288, đổi sang pt bằng K = 393/288; màn dọc tính từ dưới dải trạng thái 24.5 pt.
import type { Host } from '@/lib/sim/types'

export const K = 393 / 288
export const VP = 24.5

export type Box = { x: number; y: number; w: number; h: number }

/** Vùng sân khấu màn dọc (đơn vị hệ 288). */
export const STAGE_PORT = (cover: boolean): Box => ({ x: 11.725, y: 100, w: 264.55, h: cover ? 300 : 290 })

/**
 * Xếp ô vuông (place() của v2.29): 1 người chiếm cả vùng; 2 đến 4 người 2 cột; 5 đến 9 người 3 cột; 10 đến 12 người 4 cột.
 * Hàng cuối căn giữa. Tính ở hệ 288 rồi đổi sang pt để khớp từng điểm ảnh với bản cũ.
 */
export function place(list: Host[], a: Box, gap = 4): { h: Host; box: Box; w288: number }[] {
  const n = list.length
  const out = (h: Host, x: number, y: number, w: number, hh: number) => ({ h, w288: w, box: { x: x * K, y: y * K + VP, w: w * K, h: hh * K } })
  if (!n) return []
  if (n === 1) return [out(list[0], a.x, a.y, a.w, a.h)]
  const cols = n <= 4 ? 2 : n <= 9 ? 3 : 4
  const rows = Math.ceil(n / cols)
  const s = Math.floor(Math.min((a.w - gap * (cols - 1)) / cols, (a.h - gap * (rows - 1)) / rows))
  const gh = rows * s + gap * (rows - 1)
  const oy = a.y + (a.h - gh) / 2
  return list.map((h, i) => {
    const r = Math.floor(i / cols)
    const c = i % cols
    const inRow = r === rows - 1 ? n - r * cols : cols
    const rw = inRow * s + gap * (inRow - 1)
    const rx = a.x + (a.w - rw) / 2
    return out(h, rx + c * (s + gap), oy + r * (s + gap), s, s)
  })
}

/**
 * Chế độ phóng to (focusView của v2.29): ô được chọn vuông lớn nhất còn chừa 58 (hệ 288) cho dải ô nhỏ;
 * dải cao 52, cách ô lớn 8. Màn dọc: dải nằm ngang bên dưới.
 */
export function focusPlace(list: Host[], a: Box, id: string) {
  const f = list.find((h) => h.id === id)
  if (!f) return null
  const s = Math.min(a.w, a.h - 58)
  return {
    main: { h: f, w288: s, box: { x: (a.x + (a.w - s) / 2) * K, y: a.y * K + VP, w: s * K, h: s * K } },
    strip: { x: a.x * K, y: (a.y + s + 8) * K + VP, w: a.w * K, h: 52 * K },
  }
}
