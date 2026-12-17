// Danh sách 81 trang và cách sắp xếp theo phase (giữ đúng logic v2.29: phaseGroups, P2SWAP, P2AFTER, P2BEFORE).
// Dữ liệu sinh bằng scripts/extract-legacy.mjs từ legacy/ (không sửa tay file JSON).
import content from '@/data/legacy-content.json'
import type { Phase } from '@/lib/url-state'
import { enUi } from '@/data/ui-glossary'

export type Text = { vi: string; ja: string }
export type NoteKind = 's' | 'p' | 'n'

export type CaseContent = {
  id: string
  title: Text
  try: Text | null
  summary: { ja: string[]; en: string[]; vi?: string[]; sp: string } | null
  timeline: { at: number; vi: string; ja: string }[]
  notes: { kind: NoteKind | string; vi: string; ja: string; ref: string | null }[]
  doc: boolean | string | null
  landscape: boolean
}

type Group = { vi: string; ja: string; proposals: boolean; ids: string[] }

const data = content as unknown as {
  groups: Group[]
  p2swap: Record<string, string>
  p2after: Record<string, string[]>
  p2before: Record<string, string[]>
  members: Record<string, { ja: string; en: string }>
  cases: Record<string, CaseContent>
}

export const CASES = data.cases
export const CASE_IDS = Object.keys(data.cases)
export const MEMBERS = data.members
const P2REV = Object.fromEntries(Object.entries(data.p2swap).map(([k, v]) => [v, k]))

export function getCase(id: string): CaseContent | undefined {
  return data.cases[id]
}

export const isPhase2Only = (id: string) => /^p\d/.test(id)

export type SideGroup = { index: number; name: Text; items: { id: string; badge?: 'up' | 'new' }[] }

export function phaseGroups(phase: Phase): SideGroup[] {
  return data.groups
    .map((g, index) => ({ g, index }))
    .filter(({ g }) => !g.proposals)
    .map(({ g, index }) => {
      const name = { vi: g.vi, ja: g.ja }
      if (phase === 1) return { index, name, items: g.ids.map((id) => ({ id })) }
      const items: SideGroup['items'] = []
      for (const id of g.ids) {
        for (const b of data.p2before[id] ?? []) items.push({ id: b, badge: 'new' })
        items.push(data.p2swap[id] ? { id: data.p2swap[id], badge: 'up' } : { id })
        for (const a of data.p2after[id] ?? []) items.push({ id: a, badge: 'new' })
      }
      return { index, name, items }
    })
}

/** Case thật sự hiển thị cho một id ở một phase (giống loadCase của v2.29). */
export function resolveCase(id: string, phase: Phase): { id: string; phase: Phase } {
  if (isPhase2Only(id)) return { id, phase: 2 }
  if (phase === 2 && data.p2swap[id]) return { id: data.p2swap[id], phase: 2 }
  return { id, phase }
}

/** Case tương ứng khi chuyển sang phase khác. */
export function caseForPhase(id: string, phase: Phase): string {
  if (phase === 2) return data.p2swap[id] ?? id
  if (!isPhase2Only(id)) return id
  if (P2REV[id]) return P2REV[id]
  for (const [anchor, list] of [...Object.entries(data.p2after), ...Object.entries(data.p2before)]) {
    if (list.includes(id)) return anchor
  }
  return 'a1'
}

export function groupOf(id: string, phase: Phase): SideGroup | undefined {
  return phaseGroups(phase).find((g) => g.items.some((x) => x.id === id))
}

/** Đổi tên thành viên trong ghi chú theo ngôn ngữ (nmSub của v2.29). Chế độ English: tên nút tiếng Nhật trong chữ
 *  tiếng Việt đổi sang chữ English của app (v3.11). */
export function memberNames(s: string, ja: boolean) {
  const out = s.replace(/\b(Ren|Haru|Kai)\b/g, (m) => MEMBERS[m][ja ? 'ja' : 'en'])
  return ja ? out : enUi(out)
}
