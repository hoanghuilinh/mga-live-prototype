// Bố cục màn live. Số gốc của v2.29 viết ở hệ 288, đổi sang pt bằng K = 393/288; màn dọc tính từ dưới dải trạng thái 24.5 pt.
import type { Host } from '@/lib/sim/types'

export const K = 393 / 288
export const VP = 24.5

export type Box = { x: number; y: number; w: number; h: number }

/** Vùng sân khấu màn dọc (đơn vị hệ 288). */
export const STAGE_PORT = (cover: boolean): Box => ({ x: 11.725, y: 100, w: 264.55, h: cover ? 300 : 290 })
/** Vùng sân khấu màn ngang (LST của v2.29, hệ 288, tính trong vùng màn đã chừa tai thỏ). */
export const STAGE_LAND: Box = { x: 8, y: 46, w: 400, h: 226 }
/** Vùng màn khi nằm ngang chừa cạnh có camera (iPhone 30 × K, Android 22 × K). */
export const LAND_INSET = { ios: 40.94, android: 30.02 } as const

/**
 * Xếp ô vuông (place() của v2.29): 1 người chiếm cả vùng; 2 đến 4 người 2 cột; 5 đến 9 người 3 cột; 10 đến 12 người 4 cột.
 * Hàng cuối căn giữa. Tính ở hệ 288 rồi đổi sang pt để khớp từng điểm ảnh với bản cũ.
 */
export function place(list: Host[], a: Box, land = false, gap = 4): { h: Host; box: Box; w288: number }[] {
  const oy = land ? 0 : VP
  const n = list.length
  const out = (h: Host, x: number, y: number, w: number, hh: number) => ({ h, w288: w, box: { x: x * K, y: y * K + oy, w: w * K, h: hh * K } })
  if (!n) return []
  if (n === 1) return [out(list[0], a.x, a.y, a.w, a.h)]
  const cols = n <= 4 ? 2 : n <= 9 ? 3 : 4
  const rows = Math.ceil(n / cols)
  const s = Math.floor(Math.min((a.w - gap * (cols - 1)) / cols, (a.h - gap * (rows - 1)) / rows))
  const gh = rows * s + gap * (rows - 1)
  const top = a.y + (a.h - gh) / 2
  return list.map((h, i) => {
    const r = Math.floor(i / cols)
    const c = i % cols
    const inRow = r === rows - 1 ? n - r * cols : cols
    const rw = inRow * s + gap * (inRow - 1)
    const rx = a.x + (a.w - rw) / 2
    return out(h, rx + c * (s + gap), top + r * (s + gap), s, s)
  })
}

/**
 * Chế độ phóng to (focusView của v2.29): ô được chọn vuông lớn nhất còn chừa 58 (hệ 288) cho dải ô nhỏ;
 * dải cao 52, cách ô lớn 8. Màn dọc: dải nằm ngang bên dưới.
 */
export function focusPlace(list: Host[], a: Box, id: string, land = false) {
  const f = list.find((h) => h.id === id)
  if (!f) return null
  // Màn ngang: ô lớn bên trái, dải ô nhỏ dọc rộng 52 cách 10 bên phải.
  if (land) {
    const s = Math.min(a.h, a.w - 62)
    return {
      main: { h: f, w288: s, box: { x: a.x * K, y: (a.y + (a.h - s) / 2) * K, w: s * K, h: s * K } },
      strip: { x: (a.x + s + 10) * K, y: a.y * K, w: 52 * K, h: a.h * K },
      vertical: true,
    }
  }
  const s = Math.min(a.w, a.h - 58)
  return {
    main: { h: f, w288: s, box: { x: (a.x + (a.w - s) / 2) * K, y: a.y * K + VP, w: s * K, h: s * K } },
    strip: { x: a.x * K, y: (a.y + s + 8) * K + VP, w: a.w * K, h: 52 * K },
    vertical: false,
  }
}

/**
 * Hình ghép fan xem ở màn ngang (composite() của v2.29): người nổi bật (featured, hoặc người đầu) chiếm 60% bề ngang,
 * những người còn lại xếp lưới vuông khe 3 bên phải. Hệ 288, không cộng dải trạng thái.
 */
/**
 * Hình ghép màn ngang: người nổi bật 60%, lưới nhỏ bên phải. maxR (hệ 288): mép phải tối đa của lưới nhỏ, để lưới
 * không lấn sang cột bình luận (v2.29 bỏ qua phần lùi vào của tai thỏ nên cột phải lấn 24 pt khi có từ 4 người).
 */
export function composite(list: Host[], a: Box, maxR = Infinity): { h: Host; box: Box; w288: number }[] {
  const out = (h: Host, x: number, y: number, w: number, hh: number) => ({ h, w288: w, box: { x: x * K, y: y * K, w: w * K, h: hh * K } })
  if (!list.length) return []
  if (list.length === 1) return [out(list[0], a.x, a.y, a.w, a.h)]
  const f = list.find((h) => h.featured) ?? list[0]
  const rest = list.filter((h) => h !== f)
  const fw = Math.round(a.w * 0.6)
  const n = rest.length
  const cols = n <= 2 ? 1 : n <= 6 ? 2 : 3
  const rows = Math.ceil(n / cols)
  const g = 3
  const fit = (w: number) => {
    const s = Math.min((w - g * (cols - 1)) / cols, (a.h - g * (rows - 1)) / rows)
    return { w, s, gw: cols * s + g * (cols - 1) }
  }
  // Lưới căn giữa vùng bên phải như v2.29; chỉ khi mép phải lưới vượt maxR mới thu vùng lại.
  const x0 = a.x + fw + 3
  let ar = fit(a.w - fw - 3)
  if (x0 + (ar.w + ar.gw) / 2 > maxR) ar = fit(maxR - x0)
  const { s, gw } = ar
  const gh = rows * s + g * (rows - 1)
  return [
    out(f, a.x, a.y, fw, a.h),
    ...rest.map((h, i) =>
      out(h, x0 + (ar.w - gw) / 2 + (i % cols) * (s + g), a.y + (a.h - gh) / 2 + Math.floor(i / cols) * (s + g), s, s),
    ),
  ]
}
