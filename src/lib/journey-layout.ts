// Bố cục canvas Toàn cảnh luồng, theo cách của OffloopHQ/ui-journey-review (MIT, src/layout.js):
// mỗi làn là một trục chính nằm ngang (các màn nối bằng mũi tên có nhãn thao tác); nhánh nằm trong khung xám riêng
// bên dưới trục, các khung đặt cạnh nhau không chồng và giữ chỗ cố định dù nhánh khác mở hay đóng; nhánh mở thì
// làn bên dưới dịch xuống. Hàm thuần: đầu vào là các làn và tập nhánh đang mở.
import { isScreen, type JLane, type JText } from '@/data/journey'

export const CW = 200 // bề ngang ảnh màn (393 × 852 thu nhỏ)
export const CH = Math.round((CW * 852) / 393)
export const HEAD = 56 // mã, tiêu đề và dòng trạng thái phía trên ảnh
export const SH = HEAD + CH
export const CHIP_H = 32
export const BOX_BAR = 64
const LANE_HEAD = 76
const TEXT_W = 200
const TEXT_H = 96
const SPINE_GAP = 136 // đủ chỗ cho nhãn thao tác
const COL_GAP = 56
const LABELED_GAP = 136
const ROW_GAP = 48
const PAD_X = 28
const PAD_BOTTOM = 28
const SIBLING_GAP = 36
const CANVAS_PAD = 56
const LANE_GAP = 120
const CHIP_STEP = 40
const ENTRY_DROP = 96 // từ dưới nút nhánh tới mép trên khung nhánh
const MAX_COLS = 3

export type Pt = [number, number]
export type GNode = {
  id: string
  kind: 'screen' | 'text'
  x: number
  y: number
  w: number
  h: number
  lane: string
  branch?: string
  /** Dòng nhỏ dưới tiêu đề: thao tác dẫn vào màn (màn đầu của một chuỗi trong nhánh). */
  state?: JText
  error?: boolean
  text?: JText
  go?: string
}
export type GEdge = { key: string; from: string; to: string; points: Pt[]; label?: JText; labelAt?: Pt; error?: boolean; branch?: string }
export type GChip = { branch: string; from: string; title: JText; count: number; error?: boolean; open: boolean; x: number; y: number }
export type GBox = { id: string; from: string; lane: string; title: JText; count: number; error?: boolean; open: boolean; x: number; y: number; w: number; h: number }
export type GLane = { id: string; phase: 1 | 2; title: JText; desc: JText; x: number; y: number }
export type Graph = { lanes: GLane[]; nodes: GNode[]; edges: GEdge[]; chips: GChip[]; boxes: GBox[]; width: number; height: number }

export function layoutJourney(lanes: JLane[], open: Set<string>): Graph {
  const nodes: GNode[] = []
  const edges: GEdge[] = []
  const chips: GChip[] = []
  const boxes: GBox[] = []
  const outLanes: GLane[] = []
  let width = 0
  let top = CANVAS_PAD

  for (const lane of lanes) {
    outLanes.push({ id: lane.id, phase: lane.phase, title: lane.title, desc: lane.desc, x: CANVAS_PAD, y: top })
    const y0 = top + LANE_HEAD
    const cy = y0 + HEAD + CH / 2 // đường trục: giữa ảnh
    let x = CANVAS_PAD
    const spine: GNode[] = []
    for (const s of lane.spine) {
      const n: GNode = isScreen(s)
        ? { id: s.id, kind: 'screen', x, y: y0, w: CW, h: SH, lane: lane.id }
        : { id: s.key, kind: 'text', x, y: cy - TEXT_H / 2, w: TEXT_W, h: TEXT_H, lane: lane.id, text: s.text, go: s.go }
      spine.push(n)
      x += n.w + SPINE_GAP
    }
    nodes.push(...spine)
    for (let i = 0; i < spine.length - 1; i++) {
      const a = spine[i]
      const b = spine[i + 1]
      const label = lane.spine[i].next
      const x1 = a.x + a.w
      const x2 = b.x
      edges.push({ key: `${a.id}>${b.id}`, from: a.id, to: b.id, points: [[x1, cy], [x2, cy]], label, labelAt: label ? [(x1 + x2) / 2, cy] : undefined })
    }
    width = Math.max(width, x - SPINE_GAP + CANVAS_PAD)

    // Nút nhánh dưới ảnh màn gốc.
    const byFrom: Record<string, number> = {}
    let chipsBottom = y0 + SH
    for (const b of lane.branches) {
      const p = spine.find((n) => n.id === b.from)!
      const k = (byFrom[b.from] = (byFrom[b.from] ?? 0) + 1) - 1
      const count = b.chains.reduce((s, c) => s + c.nodes.length, 0)
      const y = y0 + SH + 16 + k * CHIP_STEP
      chips.push({ branch: b.id, from: b.from, title: b.title, count, error: b.error, open: open.has(b.id), x: p.x, y })
      chipsBottom = Math.max(chipsBottom, y + CHIP_H)
    }
    const boxY = chipsBottom + ENTRY_DROP

    // Khung nhánh: các chuỗi xếp thành hàng, tối đa 3 cột một hàng; một chuỗi không bị tách.
    let minX = CANVAS_PAD
    let laneBottom = chipsBottom
    lane.branches.forEach((b, bi) => {
      const anchor = spine.find((n) => n.id === b.from)!
      const rows: (typeof b.chains)[] = [[]]
      let cols = 0
      for (const c of b.chains) {
        if (cols > 0 && cols + c.nodes.length > MAX_COLS) {
          rows.push([])
          cols = 0
        }
        rows[rows.length - 1].push(c)
        cols += c.nodes.length
      }
      const rowW = rows.map((r) => r.reduce((w, c, i) => w + (i ? COL_GAP : 0) + c.nodes.length * CW + (c.nodes.length - 1) * LABELED_GAP, 0))
      const w = Math.max(...rowW) + PAD_X * 2
      const h = BOX_BAR + rows.length * SH + (rows.length - 1) * ROW_GAP + PAD_BOTTOM
      const bx = Math.max(anchor.x - PAD_X, minX)
      minX = bx + w + SIBLING_GAP
      const isOpen = open.has(b.id)
      const count = b.chains.reduce((s, c) => s + c.nodes.length, 0)
      boxes.push({ id: b.id, from: b.from, lane: lane.id, title: b.title, count, error: b.error, open: isOpen, x: bx, y: boxY, w, h })
      if (!isOpen) return
      let ry = boxY + BOX_BAR
      let first: GNode | undefined
      for (const row of rows) {
        let rx = bx + PAD_X
        for (const chain of row) {
          chain.nodes.forEach((n, i) => {
            const g: GNode = { id: n.id, kind: 'screen', x: rx, y: ry, w: CW, h: SH, lane: lane.id, branch: b.id, error: chain.error, state: i === 0 ? chain.action : undefined }
            nodes.push(g)
            first ??= g
            const nx = chain.nodes[i + 1]
            if (nx) {
              const ccy = ry + HEAD + CH / 2
              const x1 = rx + CW
              const x2 = rx + CW + LABELED_GAP
              edges.push({ key: `${n.id}>${nx.id}`, from: n.id, to: nx.id, points: [[x1, ccy], [x2, ccy]], label: n.next, labelAt: n.next ? [(x1 + x2) / 2, ccy] : undefined, error: chain.error, branch: b.id })
              rx = x2
            } else rx += CW + COL_GAP
          })
        }
        ry += SH + ROW_GAP
      }
      // Đường vào nhánh: từ dưới các nút nhánh của màn gốc xuống mép trên khung, ở cột của màn đầu.
      const ax = anchor.x + anchor.w / 2
      const ay = chipsBottom + 8
      const ex = first!.x + CW / 2
      const mid = ay + 20 + (bi % 4) * 14
      edges.push({ key: `${b.id}:in`, from: b.from, to: first!.id, points: Math.abs(ax - ex) < 1 ? [[ax, ay], [ex, boxY]] : [[ax, ay], [ax, mid], [ex, mid], [ex, boxY]], error: b.error, branch: b.id })
      laneBottom = Math.max(laneBottom, boxY + h)
      width = Math.max(width, bx + w + CANVAS_PAD)
    })
    top = laneBottom + LANE_GAP
  }
  return { lanes: outLanes, nodes, edges, chips, boxes, width, height: top - LANE_GAP + CANVAS_PAD }
}

/** Đường gấp khúc có góc bo 16 (connectorPath của ui-journey-review). */
export function connectorPath(points: Pt[]) {
  let d = `M ${points[0][0]} ${points[0][1]}`
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i]
    const [px, py] = points[i - 1]
    const [nx, ny] = points[i + 1]
    const inc = Math.hypot(x - px, y - py)
    const out = Math.hypot(nx - x, ny - y)
    const r = Math.min(16, inc / 2, out / 2)
    if (!r) continue
    d += ` L ${x + ((px - x) * r) / inc} ${y + ((py - y) * r) / inc} Q ${x} ${y} ${x + ((nx - x) * r) / out} ${y + ((ny - y) * r) / out}`
  }
  const [lx, ly] = points[points.length - 1]
  return `${d} L ${lx} ${ly}`
}
