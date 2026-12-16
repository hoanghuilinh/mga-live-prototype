// Tính vị trí cho canvas Toàn cảnh luồng: hàm thuần, đầu vào là các làn và tập nhánh đang mở.
// Trục chính một hàng; mỗi nhánh mở thành một hàng bên dưới, bắt đầu ở cột màn gốc. Hàng của màn gốc
// bên phải xếp trên (gần trục), nên đường dọc của màn gốc bên trái không cắt qua ảnh của hàng khác.
import { isScreen, type JLane, type JText } from '@/data/journey'

export const CW = 200 // bề ngang ảnh màn (393 × 852 thu nhỏ)
export const CH = Math.round((CW * 852) / 393)
export const LABEL = 48 // tiêu đề phía trên ảnh
const GAP = 168 // khoảng giữa hai màn liền nhau (đủ chỗ cho nhãn thao tác)
const CHAIN_GAP = 72 // khoảng giữa hai chuỗi trong một nhánh
const TEXT_W = 184
const TEXT_H = 92
const CHIP_H = 32
const CHIP_STEP = 40
const DROP = 52 // từ đường ngang của nhánh xuống tới tiêu đề màn
const LANE_HEAD = 76
const LANE_GAP = 96
const LEFT = 48
const TRUNK = 24 // đường dọc của nhánh nằm bên trái cột màn gốc

export type LNode = {
  key: string
  kind: 'screen' | 'text'
  id?: string
  text?: JText
  go?: string
  x: number
  y: number
  w: number
  h: number
  lane: string
  branch?: string
  error?: boolean
}
export type LChip = { branch: string; title: JText; count: number; open: boolean; error?: boolean; x: number; y: number; w: number; h: number }
export type LEdge = { key: string; d: string; label?: JText; lx?: number; ly?: number; lw?: number; error?: boolean; branch?: string }
export type LLane = { id: string; phase: 1 | 2; title: JText; desc: JText; x: number; y: number; w: number; h: number }
export type Layout = { nodes: LNode[]; chips: LChip[]; edges: LEdge[]; lanes: LLane[]; width: number; height: number }

export function layoutJourney(lanes: JLane[], open: Set<string>, top = 40): Layout {
  const nodes: LNode[] = []
  const chips: LChip[] = []
  const edges: LEdge[] = []
  const out: LLane[] = []
  let y = top
  let width = 0

  for (const lane of lanes) {
    const laneTop = y
    const rowTop = laneTop + LANE_HEAD
    const cardTop = rowTop + LABEL
    const cy = cardTop + CH / 2
    let x = LEFT
    const pos: Record<string, { x: number; i: number }> = {}
    const spineNodes: LNode[] = []

    lane.spine.forEach((s, i) => {
      if (isScreen(s)) {
        const n: LNode = { key: s.id, kind: 'screen', id: s.id, x, y: cardTop, w: CW, h: CH, lane: lane.id }
        nodes.push(n)
        spineNodes.push(n)
        pos[s.id] = { x, i }
        x += CW + GAP
      } else {
        const n: LNode = { key: s.key, kind: 'text', text: s.text, go: s.go, x, y: cy - TEXT_H / 2, w: TEXT_W, h: TEXT_H, lane: lane.id }
        nodes.push(n)
        spineNodes.push(n)
        x += TEXT_W + GAP
      }
    })
    // Đường nối trên trục chính, nhãn là thao tác.
    lane.spine.forEach((s, i) => {
      const a = spineNodes[i]
      const b = spineNodes[i + 1]
      if (!b) return
      const x1 = a.x + a.w
      const x2 = b.x
      edges.push({ key: `${a.key}>${b.key}`, d: `M${x1} ${cy}H${x2}`, label: s.next, lx: x1 + 10, ly: cy - 8, lw: x2 - x1 - 20 })
    })
    width = Math.max(width, x - GAP + LEFT)

    // Nút nhánh dưới màn gốc.
    const chipsOf: Record<string, number> = {}
    for (const b of lane.branches) {
      const p = pos[b.from]
      const k = (chipsOf[b.from] = (chipsOf[b.from] ?? 0) + 1) - 1
      const count = b.chains.reduce((s, c) => s + c.nodes.length, 0)
      chips.push({ branch: b.id, title: b.title, count, open: open.has(b.id), error: b.error, x: p.x, y: cardTop + CH + 14 + k * CHIP_STEP, w: CW, h: CHIP_H })
    }
    const maxChips = Math.max(0, ...Object.values(chipsOf))
    let rowY = cardTop + CH + 14 + maxChips * CHIP_STEP + 28

    // Hàng của các nhánh đang mở: màn gốc bên phải xếp trước (gần trục). Nhánh không chồng lên nhau dùng chung hàng,
    // miễn đường dọc của mọi nhánh không cắt qua ảnh của hàng nằm trên nó.
    const ROW_H = DROP + LABEL + CH + 40
    const rows = lane.branches
      .map((b, order) => ({ b, order, i: pos[b.from].i }))
      .filter((r) => open.has(r.b.id))
      .sort((a, b) => b.i - a.i || a.order - b.order)
    type Placed = { b: (typeof rows)[number]['b']; row: number; x0: number; x1: number; trunk: number }
    const placed: Placed[] = []
    for (const { b } of rows) {
      const p = pos[b.from]
      let cx = p.x
      b.chains.forEach((c) => (cx += c.nodes.length * CW + (c.nodes.length - 1) * GAP + CHAIN_GAP))
      const trunk = p.x - TRUNK
      const x0 = trunk - 12
      const x1 = cx - CHAIN_GAP + 56
      const hits = (a0: number, a1: number, q: Placed) => a0 < q.x1 && q.x0 < a1
      let row = 0
      for (; row < placed.length; row++) {
        const free = placed.every((q) => {
          if (q.trunk === trunk) return q.row !== row // cùng màn gốc: chung đường dọc, khác hàng
          if (q.row === row && hits(x0, x1, q)) return false // chồng ảnh trong cùng hàng
          if (q.row < row && q.x0 <= trunk && trunk <= q.x1) return false // đường dọc của mình cắt hàng trên
          if (q.row > row && x0 <= q.trunk && q.trunk <= x1) return false // mình chắn đường dọc của nhánh bên dưới
          return true
        })
        if (free) break
      }
      placed.push({ b, row, x0, x1, trunk })
    }
    const nRows = placed.reduce((m, q) => Math.max(m, q.row + 1), 0)
    for (const { b, row, trunk: tx } of placed) {
      const p = pos[b.from]
      const chip = chips.find((c) => c.branch === b.id)!
      const top = rowY + row * ROW_H
      const busY = top + 6
      const ctop = top + DROP + LABEL
      const ccy = ctop + CH / 2
      let cx = p.x
      const drops: number[] = []
      b.chains.forEach((c, ci) => {
        const startX = cx
        c.nodes.forEach((n, ni) => {
          nodes.push({ key: n.id, kind: 'screen', id: n.id, x: cx, y: ctop, w: CW, h: CH, lane: lane.id, branch: b.id, error: c.error })
          const nx = cx + CW + GAP
          if (ni < c.nodes.length - 1) {
            edges.push({ key: `${n.id}>${c.nodes[ni + 1].id}`, d: `M${cx + CW} ${ccy}H${nx}`, label: n.next, lx: cx + CW + 10, ly: ccy - 8, lw: GAP - 20, error: c.error, branch: b.id })
          }
          cx = ni < c.nodes.length - 1 ? nx : cx + CW
        })
        const dx = startX + CW / 2
        drops.push(dx)
        edges.push({
          key: `${b.id}:drop${ci}`,
          d: `M${dx} ${busY}V${top + DROP - 4}`,
          label: c.action,
          lx: dx + 8,
          ly: busY + 6,
          lw: CW / 2 + 40,
          error: c.error ?? b.error,
          branch: b.id,
        })
        cx += CHAIN_GAP
      })
      // Đường từ nút nhánh: sang trái, xuống, rồi ngang qua đầu các chuỗi.
      const last = drops[drops.length - 1]
      edges.push({
        key: `${b.id}:trunk`,
        d: `M${p.x} ${chip.y + CHIP_H / 2}H${tx}V${busY}H${Math.max(last, tx)}`,
        error: b.error,
        branch: b.id,
      })
      width = Math.max(width, cx - CHAIN_GAP + LEFT)
    }
    rowY += nRows * ROW_H

    const h = rowY - laneTop
    out.push({ id: lane.id, phase: lane.phase, title: lane.title, desc: lane.desc, x: LEFT, y: laneTop, w: 0, h })
    y = laneTop + h + LANE_GAP
  }
  for (const l of out) l.w = width - LEFT * 2
  return { nodes, chips, edges, lanes: out, width, height: y - LANE_GAP + top }
}
