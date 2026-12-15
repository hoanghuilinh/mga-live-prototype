// Dữ liệu 81 trang lấy từ prototype v2.29 (docs/data/cases.json).
// Đợt 0 chỉ dùng để liệt kê; từ Đợt 1 mỗi case có CaseDef riêng (docs/03 mục 3).
import raw from '../../docs/data/cases.json'

export type LegacyCase = {
  id: string
  group: string
  title: string
  ja_title?: string
}

export const legacyCases: LegacyCase[] = (raw as LegacyCase[]).map((c) => ({
  id: c.id,
  group: c.group,
  title: c.title,
  ja_title: c.ja_title,
}))

export function findCase(id: string) {
  return legacyCases.find((c) => c.id === id)
}
