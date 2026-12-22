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
export type GEdge = { key: string; from: string; to: string; points: Pt[]; label?: JText; labelAt?: Pt; error?: boolean; branch?: string
  /** Đường của trục chính (đậm hơn), chỉ ở phương án tree và rows. */
  spine?: boolean
  /** Góc cong dùng trọn đoạn đầu và cuối (dây cây nối tiếp nhau không hở). */
  full?: boolean
  /** Các màn khi rê chuột thì dây này nổi lên (đường từ màn gốc tới nhánh). */
  via?: string[] }
export type GChip = { branch: string; from: string; title: JText; count: number; error?: boolean; open: boolean; x: number; y: number }
export type GBox = { id: string; from: string; lane: string; title: JText; count: number; error?: boolean; open: boolean; x: number; y: number; w: number; h: number }
export type GLane = { id: string; phase: 1 | 2; title: JText; desc: JText; x: number; y: number }
export type Graph = { lanes: GLane[]; nodes: GNode[]; edges: GEdge[]; chips: GChip[]; boxes: GBox[]; width: number; height: number }

/** Cách xếp nhánh (so sánh ở /compare/journey-lines): null là bản hiện tại, tree là phương án A, rows là phương án B. */
export type JLayout = 'tree' | 'rows' | null
export const JLAYOUTS = ['tree', 'rows'] as const

export function layoutJourney(lanes: JLane[], open: Set<string>, mode: JLayout = null): Graph {
  if (mode) return layoutStacked(lanes, open, mode)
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

const TREE_X = 12 // thân cây, tính từ mép trái màn gốc
const TREE_INDENT = 32 // mép trái nút và khung nhánh
const TREE_R = 10
const ROW_STEP = 20
const nodesOf = (b: JLane['branches'][number]) => b.chains.flatMap((c) => c.nodes.map((n) => n.id))

/**
 * Hai cách xếp không có dây cắt nhau:
 * tree: nhánh xếp dọc ngay dưới màn gốc như cây thư mục, một thân dây chung, màn kế tiếp trên trục nhường chỗ;
 * Mọi dây một màu trung tính (Linh, v3.14): lỗi nhận biết bằng nút và khung đỏ, dây không đổi màu giữa chừng;
 * rows: trục giữ nguyên, mỗi nhánh mở là một hàng riêng bên dưới, ghi rõ từ màn nào, không cần dây nối xuống.
 */
function layoutStacked(lanes: JLane[], open: Set<string>, mode: 'tree' | 'rows'): Graph {
  const g: Graph = { lanes: [], nodes: [], edges: [], chips: [], boxes: [], width: 0, height: 0 }
  const maxCols = mode === 'tree' ? 4 : Infinity
  let top = CANVAS_PAD

  const measure = (b: JLane['branches'][number]) => {
    const rows: (typeof b.chains)[] = [[]]
    let cols = 0
    for (const c of b.chains) {
      if (cols > 0 && cols + c.nodes.length > maxCols) {
        rows.push([])
        cols = 0
      }
      rows[rows.length - 1].push(c)
      cols += c.nodes.length
    }
    const rowW = rows.map((r) => r.reduce((w, c, i) => w + (i ? COL_GAP : 0) + c.nodes.length * CW + (c.nodes.length - 1) * LABELED_GAP, 0))
    return { rows, w: Math.max(...rowW) + PAD_X * 2, h: BOX_BAR + rows.length * SH + (rows.length - 1) * ROW_GAP + PAD_BOTTOM }
  }
  const placeBox = (lane: JLane, b: JLane['branches'][number], x: number, y: number, minW = 0) => {
    const m = measure(b)
    const w = Math.max(m.w, minW)
    g.boxes.push({ id: b.id, from: b.from, lane: lane.id, title: b.title, count: nodesOf(b).length, error: b.error, open: true, x, y, w, h: m.h })
    let ry = y + BOX_BAR
    for (const row of m.rows) {
      let rx = x + PAD_X
      for (const chain of row)
        chain.nodes.forEach((n, i) => {
          g.nodes.push({ id: n.id, kind: 'screen', x: rx, y: ry, w: CW, h: SH, lane: lane.id, branch: b.id, error: chain.error, state: i === 0 ? chain.action : undefined })
          const nx = chain.nodes[i + 1]
          if (!nx) {
            rx += CW + COL_GAP
            return
          }
          const cy = ry + HEAD + CH / 2
          const x1 = rx + CW
          rx = x1 + LABELED_GAP
          g.edges.push({ key: `${n.id}>${nx.id}`, from: n.id, to: nx.id, points: [[x1, cy], [rx, cy]], label: n.next, labelAt: n.next ? [(x1 + rx) / 2, cy] : undefined, branch: b.id })
        })
      ry += SH + ROW_GAP
    }
    g.width = Math.max(g.width, x + w + CANVAS_PAD)
    return m.h
  }

  for (const lane of lanes) {
    g.lanes.push({ id: lane.id, phase: lane.phase, title: lane.title, desc: lane.desc, x: CANVAS_PAD, y: top })
    const y0 = top + LANE_HEAD
    const cy = y0 + HEAD + CH / 2
    const bottom = y0 + SH
    let laneBottom = bottom
    let x = CANVAS_PAD
    const spine: GNode[] = []
    for (const s of lane.spine) {
      const n: GNode = isScreen(s)
        ? { id: s.id, kind: 'screen', x, y: y0, w: CW, h: SH, lane: lane.id }
        : { id: s.key, kind: 'text', x, y: cy - TEXT_H / 2, w: TEXT_W, h: TEXT_H, lane: lane.id, text: s.text, go: s.go }
      spine.push(n)
      g.nodes.push(n)
      const mine = lane.branches.filter((b) => b.from === n.id)
      let colW = n.w + SPINE_GAP
      let y = bottom + (mode === 'tree' ? ROW_STEP : 16)
      let prev = bottom
      mine.forEach((b, k) => {
        const isOpen = open.has(b.id)
        const count = nodesOf(b).length
        if (mode === 'rows') {
          g.chips.push({ branch: b.id, from: b.from, title: b.title, count, error: b.error, open: isOpen, x: n.x, y })
          y += CHIP_STEP
          laneBottom = Math.max(laneBottom, y - CHIP_STEP + CHIP_H)
          return
        }
        // Nhánh đóng là nút, nhánh mở là khung, cùng một chỗ trong cây; dây chạm đúng giữa nút hoặc dòng tiêu đề khung.
        const bx = n.x + TREE_INDENT
        let h = CHIP_H
        if (isOpen) {
          h = placeBox(lane, b, bx, y)
          colW = Math.max(colW, TREE_INDENT + g.boxes[g.boxes.length - 1].w + SIBLING_GAP * 2)
        } else g.chips.push({ branch: b.id, from: b.from, title: b.title, count, error: b.error, open: false, x: bx, y })
        const at = y + (isOpen ? BOX_BAR : CHIP_H) / 2
        const tx = n.x + TREE_X
        g.edges.push({ key: `${b.id}:trunk`, from: b.from, to: b.id, points: [[tx, prev], [tx, at - TREE_R]], via: mine.slice(k).flatMap(nodesOf), branch: b.id })
        g.edges.push({ key: `${b.id}:in`, from: b.from, to: b.id, points: [[tx, at - TREE_R], [tx, at], [bx, at]], full: true, via: nodesOf(b), branch: b.id })
        prev = at - TREE_R
        y += h + (isOpen || open.has(mine[k + 1]?.id) ? ROW_STEP : CHIP_STEP - CHIP_H)
        laneBottom = Math.max(laneBottom, y)
      })
      x += colW
    }
    spine.slice(0, -1).forEach((a, i) => {
      const b = spine[i + 1]
      const label = lane.spine[i].next
      const x1 = a.x + a.w
      g.edges.push({ key: `${a.id}>${b.id}`, from: a.id, to: b.id, points: [[x1, cy], [b.x, cy]], label, labelAt: label ? [x1 + SPINE_GAP / 2, cy] : undefined, spine: true })
      g.width = Math.max(g.width, b.x + b.w + CANVAS_PAD)
    })
    if (mode === 'rows') {
      const opened = lane.spine.flatMap((s) => (isScreen(s) ? lane.branches.filter((b) => b.from === s.id && open.has(b.id)) : []))
      const minW = Math.max(0, ...opened.map((b) => measure(b).w))
      if (opened.length) laneBottom += ROW_GAP - 16
      for (const b of opened) laneBottom += 16 + placeBox(lane, b, CANVAS_PAD, laneBottom + 16, minW)
    }
    top = laneBottom + LANE_GAP
  }
  g.height = top - LANE_GAP + CANVAS_PAD
  return g
}

/** Đường gấp khúc có góc bo 16 (connectorPath của ui-journey-review). */
export function connectorPath(points: Pt[], full = false) {
  let d = `M ${points[0][0]} ${points[0][1]}`
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i]
    const [px, py] = points[i - 1]
    const [nx, ny] = points[i + 1]
    const inc = Math.hypot(x - px, y - py)
    const out = Math.hypot(nx - x, ny - y)
    const r = full ? Math.min(16, inc, out) : Math.min(16, inc / 2, out / 2)
    if (!r) continue
    d += ` L ${x + ((px - x) * r) / inc} ${y + ((py - y) * r) / inc} Q ${x} ${y} ${x + ((nx - x) * r) / out} ${y + ((ny - y) * r) / out}`
  }
  const [lx, ly] = points[points.length - 1]
  return `${d} L ${lx} ${ly}`
}
