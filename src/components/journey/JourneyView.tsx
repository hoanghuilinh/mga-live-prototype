'use client'

// Toàn cảnh luồng: canvas mọi màn (ảnh thật), nhánh trạng thái và lỗi, màn chi tiết, bảng lệnh ⌘K.
// Học theo OffloopHQ/ui-journey-review (MIT) gần như mọi chi tiết: camera chạy ngoài React (src/lib/journey-camera.ts),
// bố cục cây: nhánh ngay dưới màn gốc (src/lib/journey-layout.ts, v3.15), minimap vẽ bằng canvas, rê chuột lên màn làm nổi đường nối,
// mở nhánh thì bay tới khung, thu gọn thì về chỗ cũ. Dựng bằng shadcn và Lucide, không thêm thư viện.
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ChevronDown, ChevronsDownUp, ChevronsUpDown, Eye, EyeOff, Info, Languages, Maximize, MessageSquare, Minus, Plus, Search, X } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button, buttonVariants } from '@/components/ui/button'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { memberNames } from '@/cases/registry'
import { detailOrder, isScreen, JOURNEY, type JLane, type JPhase, type JText } from '@/data/journey'
import { CURRENT_LANES } from '@/data/journey-current'
import { TAP_RECTS, TAP_STATE } from '@/data/journey-taps'
import type { UiLang } from '@/i18n/ui'
import { JourneyCamera, type Cam } from '@/lib/journey-camera'
import { CH, CHIP_H, connectorPath, CW, HEAD, layoutJourney, RING, tapBox, type Graph, type GNode, type JLayout } from '@/lib/journey-layout'
import { caseHref, DEFAULT_VIEW, type Lang } from '@/lib/url-state'
import { useComments } from '@/lib/comments/client'
import { cn } from '@/lib/utils'
import { CommentList, NewDot } from './CommentParts'
import { JourneyDetail, screenOf, shotOf, type DetailChip, type SeqItem } from './JourneyDetail'
import { JourneyPalette, type PalItem } from './JourneyPalette'
import { JS } from './strings'

/** Màn nằm ở làn nào, nhánh nào (để mở nhánh trước khi bay tới, và ghi vị trí trong màn chi tiết). */
function whereIs(lanes: JLane[]) {
  const m: Record<string, { lane: JLane; branch?: string; branchTitle?: JText; error?: boolean }> = {}
  for (const lane of lanes) {
    for (const s of lane.spine) if (isScreen(s)) m[s.id] = { lane }
    for (const b of lane.branches) for (const c of b.chains) for (const n of c.nodes) m[n.id] = { lane, branch: b.id, branchTitle: b.title, error: c.error || b.error }
  }
  return m
}
const EVERY = [...JOURNEY, ...CURRENT_LANES]
const WHERE = whereIs(EVERY)
/** Ba phạm vi: 0 app hiện tại (ảnh chụp app đang chạy), 1 phase 1, 2 phase 1 + 2. App hiện tại xem riêng, không trộn với bản đề xuất. */
const lanesFor = (p: JPhase) => (p === 0 ? CURRENT_LANES : JOURNEY.filter((l) => p === 2 || l.phase === 1))
/** Phạm vi cần bật để thấy một màn; màn phase 1 có ở cả hai phạm vi 1 và 2 nên giữ phạm vi đang xem. */
const scopeOf = (id: string | null | undefined, cur: JPhase): JPhase => {
  const p = id ? WHERE[id]?.lane.phase : undefined
  return p === undefined ? cur : p === 1 ? (cur === 2 ? 2 : 1) : p
}
const MINI_W = 156
const MINI_H = 92
const EASE = 'cubic-bezier(.2,0,0,1)'

export function JourneyView() {
  const sp = useSearchParams()
  const [lang, setLang] = useState<Lang>(sp.get('lang') === 'en' ? 'en' : 'ja')
  const [detail, setDetail] = useState<string | null>(() => {
    const d = sp.get('detail')
    return d && WHERE[d] ? d : null
  })
  const [phase, setPhase] = useState<JPhase>(() => {
    const p = sp.get('phase')
    return scopeOf(sp.get('detail') ?? sp.get('node'), p === '2' ? 2 : p === 'current' ? 0 : 1)
  })
  const L: UiLang = lang === 'ja' ? 'ja' : 'vi'
  const ja = L === 'ja'
  const tx = useCallback((t: JText) => memberNames(ja ? t.ja : t.vi, ja), [ja])
  const title = useCallback((id: string) => tx(screenOf(id)!.title), [tx])

  const lanes = useMemo(() => lanesFor(phase), [phase])
  // Trang so sánh /compare/journey-lines: ?layout=rows (phương án B), &open=all|<nhánh,nhánh>, &z=0.6, &embed=1 (ẩn thanh trên).
  const mode: JLayout = sp.get('layout') === 'rows' ? 'rows' : 'tree'
  // Dây đi từ đúng phần tử được bấm (Linh chọn B, v3.27). ?wires=edge: cách cũ, nối từ cạnh màn, chỉ để đối chiếu ở /compare/journey-wires.
  const taps = mode === 'tree' && sp.get('wires') !== 'edge' ? TAP_RECTS[lang] : undefined
  /** Khoanh quanh phần tử (Linh, v3.26), mặc định ẩn (v3.27): dây chạm thẳng vào phần tử, đầu dây có chấm tròn. ?ring=1 là hiện. */
  const [ringOn, setRingOn] = useState(() => sp.get('ring') === '1')
  const gap = ringOn ? RING : 0
  const embed = sp.get('embed') === '1'
  const [open, setOpen] = useState<Set<string>>(() => {
    const o = sp.get('open')
    if (o) return new Set(o === 'all' ? lanes.flatMap((l) => l.branches.map((b) => b.id)) : o.split(','))
    const n = sp.get('detail') ?? sp.get('node')
    const w = n ? WHERE[n] : undefined
    return new Set(w?.branch ? [w.branch] : [])
  })
  const graph = useMemo(() => layoutJourney(lanes, open, mode, taps, gap), [lanes, open, mode, taps, gap])
  const allBranches = useMemo(() => lanes.flatMap((l) => l.branches.map((b) => b.id)), [lanes])
  const allOpen = allBranches.every((b) => open.has(b))
  const seq = useMemo<SeqItem[]>(
    () => detailOrder(lanes).map((s) => ({ id: s.id, depth: s.depth, group: tx(WHERE[s.id].lane.title), meta: WHERE[s.id].branchTitle && tx(WHERE[s.id].branchTitle!), error: WHERE[s.id].error })),
    [lanes, tx],
  )

  // --- Bình luận (v3.19): số chưa xử lý trên từng màn và trên nút nhánh đang thu gọn -----------------------------
  const cm = useComments()
  const [active, setActive] = useState<string | null>(() => sp.get('comment'))
  const [listOn, setListOn] = useState(false)
  const notes = useMemo(() => {
    const m: Record<string, number> = {}
    for (const t of cm.threads)
      if (!t.resolvedBy) {
        m[t.screen] = (m[t.screen] ?? 0) + 1
        const b = WHERE[t.screen]?.branch
        if (b) m[`b:${b}`] = (m[`b:${b}`] ?? 0) + 1
      }
    return m
  }, [cm.threads])
  const notesOpen = cm.threads.filter((t) => !t.resolvedBy).length

  // --- Camera ----------------------------------------------------------------------------------------------
  const vp = useRef<HTMLDivElement>(null)
  const world = useRef<HTMLDivElement>(null)
  const camera = useRef<JourneyCamera | null>(null)
  const graphRef = useRef<Graph>(graph)
  const detailRef = useRef<string | null>(detail)
  const pct = useRef<HTMLSpanElement>(null)
  const mini = useRef<HTMLCanvasElement>(null)
  const miniWrap = useRef<HTMLDivElement>(null)
  const [miniOn, setMiniOn] = useState(true)
  const miniOnRef = useRef(true)
  useLayoutEffect(() => {
    graphRef.current = graph
    detailRef.current = detail
    miniOnRef.current = miniOn
  })

  /** Vẽ bản đồ thu nhỏ và ghi % (gọi sau mỗi lần camera ghi transform). Ẩn bản đồ khi đã thấy toàn bộ. */
  const drawHud = useCallback((cam: Cam) => {
    // Số bình luận giữ cỡ đọc được khi thu nhỏ sơ đồ (đổi theo nấc 0,25 để không tính lại kiểu ở mỗi khung hình).
    const inv = String(Math.ceil(Math.min(3, Math.max(1, 1 / cam.scale)) * 4) / 4)
    const w = world.current
    if (w && w.style.getPropertyValue('--inv') !== inv) w.style.setProperty('--inv', inv)
    if (pct.current) pct.current.textContent = `${Math.round(cam.scale * 100)}%`
    const cv = mini.current
    const wrap = miniWrap.current
    const c = camera.current
    if (!cv || !wrap || !c) return
    const g = graphRef.current
    const { width: vw, height: vh } = c.viewportSize
    const all = cam.x >= -2 && cam.y >= -2 && cam.x + g.width * cam.scale <= vw + 2 && cam.y + g.height * cam.scale <= vh + 2
    const show = miniOnRef.current && !all && vw >= 640
    wrap.style.opacity = show ? '1' : '0'
    wrap.style.pointerEvents = show ? 'auto' : 'none'
    if (!show) return
    const dpr = window.devicePixelRatio || 1
    if (cv.width !== MINI_W * dpr) {
      cv.width = MINI_W * dpr
      cv.height = MINI_H * dpr
    }
    const ctx = cv.getContext('2d')!
    const css = getComputedStyle(cv)
    const k = Math.min((MINI_W - 12) / g.width, (MINI_H - 12) / g.height)
    const ox = (MINI_W - g.width * k) / 2
    const oy = (MINI_H - g.height * k) / 2
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, MINI_W, MINI_H)
    ctx.fillStyle = css.getPropertyValue('--muted-foreground')
    ctx.globalAlpha = 0.12
    for (const b of g.boxes) if (b.open) ctx.fillRect(ox + b.x * k, oy + b.y * k, b.w * k, b.h * k)
    ctx.globalAlpha = 0.45
    ctx.strokeStyle = css.getPropertyValue('--muted-foreground')
    ctx.lineWidth = 0.5
    ctx.beginPath()
    for (const e of g.edges) e.points.forEach(([x, y], i) => (i ? ctx.lineTo(ox + x * k, oy + y * k) : ctx.moveTo(ox + x * k, oy + y * k)))
    ctx.stroke()
    for (const n of g.nodes) {
      ctx.fillStyle = css.getPropertyValue(n.error ? '--destructive' : '--foreground')
      ctx.globalAlpha = n.kind === 'ref' ? 0.18 : 0.4
      ctx.fillRect(ox + n.x * k, oy + (n.y + HEAD) * k, Math.max(1, n.w * k), Math.max(1, (n.h - HEAD) * k))
    }
    ctx.globalAlpha = 1
    ctx.strokeStyle = css.getPropertyValue('--primary')
    ctx.lineWidth = 1.5
    const rx = ox + (-cam.x / cam.scale) * k
    const ry = oy + (-cam.y / cam.scale) * k
    ctx.strokeRect(rx, ry, (vw / cam.scale) * k, (vh / cam.scale) * k)
    wrap.dataset.k = String(k)
    wrap.dataset.ox = String(ox)
    wrap.dataset.oy = String(oy)
  }, [])

  const focusNode = (n: GNode, animate: boolean) =>
    camera.current?.focusBounds({ x: n.x - 32, y: n.y - 24, width: n.w + 64, height: n.h + 48 }, animate, Math.max(0.75, Math.min(1, camera.current.cam.scale)))

  const [hi, setHi] = useState<string | null>(null)
  const hiTimer = useRef(0)
  /** Mở nhánh (và phase 2) nếu cần, tính bố cục mới ngay rồi bay tới màn. */
  const flyTo = (id: string, animate = true) => {
    const w = WHERE[id]
    const ph = scopeOf(id, phase)
    const op = w?.branch && !open.has(w.branch) ? new Set(open).add(w.branch) : open
    if (ph !== phase) setPhase(ph)
    if (op !== open) setOpen(op)
    const n = layoutJourney(lanesFor(ph), op, mode, taps, gap).nodes.find((x) => x.id === id)
    if (!n) return
    focusNode(n, animate)
    setHi(id)
    window.clearTimeout(hiTimer.current)
    hiTimer.current = window.setTimeout(() => setHi(null), 2400)
  }

  // Tạo camera một lần; vị trí đầu: 100% từ góc trái trên (như ui-journey-review), hoặc bay tới ?node=.
  useEffect(() => {
    const v = vp.current
    const w = world.current
    if (!v || !w) return
    const cam = new JourneyCamera(v, w, {
      view: () => graphRef.current,
      onCommit: drawHud,
      panOk: '[data-testid=j-card], [data-testid=j-ref]',
      blocked: () => detailRef.current !== null,
    })
    camera.current = cam
    const node = sp.get('node') ?? sp.get('detail')
    const n = node ? graphRef.current.nodes.find((x) => x.id === node) : undefined
    if (n) focusNode(n, false)
    else cam.flyTo(0, 0, Math.min(1, Number(sp.get('z')) || 1), false)
    return () => {
      cam.destroy()
      camera.current = null
    }
    // Chỉ tạo lúc mở trang.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Bố cục đổi (mở nhánh, đổi phase): màn, đường nối mới hiện dần (lệch nhau 36 ms), vẽ lại minimap.
  const seen = useRef<Set<string> | null>(null)
  useLayoutEffect(() => {
    const w = world.current
    const prev = seen.current
    seen.current = new Set([...graph.nodes.map((n) => n.id), ...graph.edges.map((e) => e.key)])
    if (camera.current) drawHud(camera.current.cam)
    if (!w || !prev || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let i = 0
    w.querySelectorAll<HTMLElement>('[data-node]').forEach((el) => {
      if (prev.has(el.dataset.node!)) return
      el.animate([{ opacity: 0, transform: 'translateY(12px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 320, delay: Math.min(i++, 12) * 36, easing: EASE, fill: 'backwards' })
    })
    w.querySelectorAll<SVGPathElement>('path[data-edge]').forEach((el) => {
      if (prev.has(el.dataset.edge!)) return
      el.animate([{ strokeDasharray: '1 1', strokeDashoffset: 1 }, { strokeDasharray: '1 1', strokeDashoffset: 0 }], { duration: 420, delay: 120, easing: EASE, fill: 'backwards' })
    })
    w.querySelectorAll<HTMLElement>('[data-box]').forEach((el) => {
      if (prev.has(`box:${el.dataset.box}`)) return
      el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: EASE, fill: 'backwards' })
    })
    for (const b of graph.boxes) if (b.open) seen.current.add(`box:${b.id}`)
  }, [graph, drawHud])

  useEffect(() => {
    if (camera.current) drawHud(camera.current.cam)
  }, [miniOn, drawHud])

  /** Sang hoặc rời app hiện tại là một sơ đồ khác: về góc đầu. Phase 1 và 1 + 2 chung sơ đồ nên giữ chỗ đang xem. */
  const changeScope = (p: JPhase) => {
    const c = camera.current
    setPhase(p)
    if (c && (p === 0) !== (phase === 0)) c.flyTo(0, 0, Math.min(1, c.cam.scale), false)
  }

  // --- Nhánh ------------------------------------------------------------------------------------------------
  const before = useRef<Record<string, Cam>>({})
  const toggleBranch = (b: string) => {
    const c = camera.current
    // Nút và khung thay chỗ cho nhau: chuyển tiêu điểm bàn phím sang phần tử mới, không để rơi về đầu trang.
    const sel = open.has(b) ? `[data-testid=j-chip][data-branch="${b}"]` : `[data-box="${b}"] [data-testid=j-region-x]`
    requestAnimationFrame(() => world.current?.querySelector<HTMLElement>(sel)?.focus({ preventScroll: true }))
    if (open.has(b)) {
      const n = new Set(open)
      n.delete(b)
      setOpen(n)
      const back = before.current[b]
      delete before.current[b]
      if (back && c) c.flyTo(back.x, back.y, back.scale)
      return
    }
    const n = new Set(open).add(b)
    setOpen(n)
    const box = layoutJourney(lanes, n, mode, taps, gap).boxes.find((x) => x.id === b)
    if (!c || !box) return
    before.current[b] = { ...c.cam }
    c.focusBounds({ x: box.x - 24, y: box.y - 120, width: box.w + 48, height: box.h + 144 }, true, Math.min(1, Math.max(c.cam.scale, 0.5)))
  }

  // --- Link: ?lang=en&phase=2&detail=a8 (giữ trạng thái để gửi cho người khác) --------------------------------
  useEffect(() => {
    document.documentElement.lang = ja ? 'ja' : 'vi'
    document.title = `${JS(L, 'title')} · MGA Live`
  }, [ja, L])
  const urlFor = useCallback(
    (d: string | null, ph: JPhase = phase) => {
      const q = new URLSearchParams()
      if (lang === 'en') q.set('lang', 'en')
      if (ph === 2) q.set('phase', '2')
      if (ph === 0) q.set('phase', 'current')
      if (mode === 'rows') q.set('layout', mode)
      if (sp.get('wires') === 'edge') q.set('wires', 'edge')
      if (taps && ringOn) q.set('ring', '1')
      if (embed) q.set('embed', '1')
      if (d) q.set('detail', d)
      if (d && active) q.set('comment', active)
      const s = q.toString()
      return `${window.location.pathname}${s ? `?${s}` : ''}`
    },
    [lang, phase, mode, taps, ringOn, embed, active, sp],
  )
  const pushed = useRef(false)
  /** Thẻ đã bấm: màn nhắc lại thì khi đóng, ảnh bay về đúng chỗ đó chứ không về màn gốc. */
  const origin = useRef<{ id: string; node: string } | null>(null)
  useEffect(() => {
    window.history.replaceState(window.history.state, '', urlFor(detailRef.current))
  }, [urlFor])
  useEffect(() => {
    const pop = () => {
      pushed.current = false
      const d = new URLSearchParams(window.location.search).get('detail')
      setDetail(d && WHERE[d] ? d : null)
      setActive(new URLSearchParams(window.location.search).get('comment'))
    }
    window.addEventListener('popstate', pop)
    return () => window.removeEventListener('popstate', pop)
  }, [])
  /** Mở màn chi tiết; mở sẵn nhánh và phase của màn để khi đóng, ảnh bay về đúng thẻ. */
  const openDetail = (id: string, node = id, comment: string | null = null) => {
    setActive(comment)
    origin.current = { id, node }
    const w = WHERE[id]
    const ph = scopeOf(id, phase)
    if (ph !== phase) setPhase(ph)
    if (w?.branch && !open.has(w.branch)) setOpen(new Set(open).add(w.branch))
    if (detail) window.history.replaceState(window.history.state, '', urlFor(id, ph))
    else {
      window.history.pushState(window.history.state, '', urlFor(id, ph))
      pushed.current = true
    }
    setDetail(id)
  }
  const closeDetail = () => {
    setActive(null)
    if (pushed.current) {
      pushed.current = false
      window.history.back()
    } else window.history.replaceState(window.history.state, '', urlFor(null))
    setDetail(null)
  }
  const cardRect = (id: string, closing: boolean) => {
    const node = origin.current?.id === id ? origin.current.node : id
    const img = world.current?.querySelector<HTMLImageElement>(`[data-node="${node}"] img`)
    if (!img) return null
    if (closing) {
      const r = img.getBoundingClientRect()
      const v = vp.current!.getBoundingClientRect()
      const inView = r.left >= v.left && r.right <= v.right && r.top >= v.top && r.bottom <= v.bottom && r.width > 40
      const n = graphRef.current.nodes.find((x) => x.id === node)
      if (!inView && n) focusNode(n, false)
    }
    return img.getBoundingClientRect()
  }

  // --- Phím tắt ----------------------------------------------------------------------------------------------
  const [pal, setPal] = useState(false)
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPal((p) => !p)
        return
      }
      if (detail || pal) return
      const t = e.target as HTMLElement
      if (t.closest('input, textarea, select, [contenteditable]') || e.metaKey || e.ctrlKey || e.altKey) return
      const c = camera.current
      if (!c) return
      const step = e.shiftKey ? 320 : 120
      if (e.key === ' ' && !t.closest('button, a')) {
        e.preventDefault()
        c.setSpace(true)
      } else if (e.key === '/') {
        e.preventDefault()
        setPal(true)
      } else if (e.key === '+' || e.key === '=') c.zoomStep(1)
      else if (e.key === '-' || e.key === '_') c.zoomStep(-1)
      else if (e.key === '0') c.fit()
      else if (e.key === '1') c.reset100()
      else if (e.key.toLowerCase() === 'm') setMiniOn((m) => !m)
      else if (e.key === 'ArrowLeft') c.panBy(step, 0)
      else if (e.key === 'ArrowRight') c.panBy(-step, 0)
      else if (e.key === 'ArrowUp') c.panBy(0, step)
      else if (e.key === 'ArrowDown') c.panBy(0, -step)
      else return
      if (e.key.startsWith('Arrow')) e.preventDefault()
    }
    const up = (e: KeyboardEvent) => {
      if (e.key === ' ') camera.current?.setSpace(false)
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
    }
  }, [detail, pal])

  // --- Rê chuột lên màn: đường nối của màn nổi lên, đường khác mờ đi ------------------------------------------
  const trace = (id: string | null) => {
    const w = world.current
    if (!w) return
    w.classList.toggle('tracing', !!id)
    w.querySelectorAll<SVGPathElement>('[data-edge]').forEach((p) => {
      const on = !!id && (p.dataset.from === id || p.dataset.to === id || !!p.dataset.via?.split(' ').includes(id))
      p.classList.toggle('on', on)
      if (!p.dataset.edge!.endsWith(':trunk')) p.setAttribute('marker-end', `url(#${on ? 'jm-on' : 'jm'})`)
    })
    w.querySelectorAll<HTMLElement>('[data-ring]').forEach((r) => r.classList.toggle('on', !!id && (r.dataset.from === id || !!r.dataset.to?.split(' ').includes(id))))
    w.querySelectorAll<HTMLElement>('[data-label]').forEach((l) => l.classList.toggle('on', !!id && (l.dataset.from === id || l.dataset.to === id)))
  }

  /** Phần tử cần khoanh: phần tử có dây thì luôn khoanh; phần tử của nhánh trạng thái chỉ khoanh khi rê chuột lên màn nó mở. */
  const rings = useMemo(() => {
    if (!taps || !ringOn) return []
    const m = new Map<string, { key: string; node: GNode; el: string; wired: boolean; to: Set<string> }>()
    const add = (node: GNode | undefined, el: string, to: string[], wired: boolean) => {
      if (!node) return
      const key = `${node.id}:${el}`
      const r = m.get(key) ?? { key, node, el, wired: false, to: new Set<string>() }
      r.wired ||= wired
      to.forEach((x) => r.to.add(x))
      m.set(key, r)
    }
    const at = (id: string) => graph.nodes.find((n) => n.id === id)
    for (const e of graph.edges) if (e.tap) add(at(e.from), e.tap, e.via ? [] : [e.to], true)
    for (const n of graph.nodes) {
      const el = TAP_STATE[n.id]?.el
      if (el) add(at(el.split('.')[0]), el, [n.id], false)
    }
    return [...m.values()]
  }, [graph, taps, ringOn])

  // --- Đang tải: chờ ảnh trong khung nhìn đầu tiên (tối đa 850 ms) ---------------------------------------------
  const [load, setLoad] = useState<number | null>(0)
  useEffect(() => {
    const v = vp.current?.getBoundingClientRect()
    const imgs = [...(world.current?.querySelectorAll('img') ?? [])].filter((im) => {
      const r = im.getBoundingClientRect()
      return v && r.right > v.left && r.left < v.right && r.bottom > v.top && r.top < v.bottom
    })
    let done = imgs.filter((im) => im.complete).length
    const finish = () => setLoad(null)
    const tick = () => (done >= imgs.length ? finish() : setLoad(Math.round((done / imgs.length) * 100)))
    const t0 = window.setTimeout(tick, 0)
    const cap = window.setTimeout(finish, 850)
    const on = () => {
      done++
      tick()
    }
    imgs.forEach((im) => !im.complete && im.addEventListener('load', on, { once: true }))
    return () => {
      window.clearTimeout(t0)
      window.clearTimeout(cap)
      imgs.forEach((im) => im.removeEventListener('load', on))
    }
  }, [])

  // --- Hướng dẫn (ẩn khi đã bấm Đã hiểu) --------------------------------------------------------------------
  const [help, setHelp] = useState(false)
  useEffect(() => {
    try {
      // Đọc lựa chọn đã lưu sau khi hydrate (localStorage không có ở server).
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setHelp(localStorage.getItem('mgaJourneyHelp') !== '0')
    } catch {
      setHelp(true)
    }
  }, [])
  const hideHelp = () => {
    setHelp(false)
    try {
      localStorage.setItem('mgaJourneyHelp', '0')
    } catch {}
  }

  // --- Bảng lệnh ---------------------------------------------------------------------------------------------
  const palItems: PalItem[] = [
    ...detailOrder(EVERY).map((s) => ({
      key: s.id,
      kind: 'screen' as const,
      code: s.id.toUpperCase(),
      title: title(s.id),
      meta: [tx(WHERE[s.id].lane.title), WHERE[s.id].branchTitle && tx(WHERE[s.id].branchTitle!)].filter(Boolean).join(' / '),
      run: (d: boolean) => (d ? openDetail(s.id) : flyTo(s.id)),
    })),
    { key: 'fit', kind: 'action', title: JS(L, 'actFit'), meta: '0', run: () => camera.current?.fit() },
    { key: '100', kind: 'action', title: JS(L, 'act100'), meta: '1', run: () => camera.current?.reset100() },
    { key: 'mini', kind: 'action', title: JS(L, 'actMini'), meta: 'M', run: () => setMiniOn((m) => !m) },
    ...(taps ? [{ key: 'ring', kind: 'action' as const, title: JS(L, ringOn ? 'ringHide' : 'ringShow'), run: () => setRingOn((v) => !v) }] : []),
    { key: 'expand', kind: 'action', title: JS(L, allOpen ? 'collapse' : 'expand'), run: () => setOpen(allOpen ? new Set() : new Set(allBranches)) },
    { key: 'phase', kind: 'action', title: JS(L, phase === 2 ? 'actPhase1' : 'actPhase2'), run: () => changeScope(phase === 2 ? 1 : 2) },
    ...(phase === 0 ? [] : [{ key: 'current', kind: 'action' as const, title: JS(L, 'actCurrent'), run: () => changeScope(0) }]),
    { key: 'lang', kind: 'action', title: JS(L, 'actLang'), run: () => setLang(lang === 'ja' ? 'en' : 'ja') },
  ]

  const dWhere = detail ? WHERE[detail] : undefined
  const dChips: DetailChip[] =
    detail && dWhere && !dWhere.branch
      ? dWhere.lane.branches.filter((b) => b.from === detail).map((b) => ({ id: b.id, title: tx(b.title), first: b.chains[0].nodes[0].id, count: b.chains.reduce((n, c) => n + c.nodes.length, 0), error: b.error }))
      : []

  const miniScrub = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const d = miniWrap.current?.dataset
    if (!d?.k || !camera.current) return
    const r = e.currentTarget.getBoundingClientRect()
    camera.current.centerOn((e.clientX - r.left - Number(d.ox)) / Number(d.k), (e.clientY - r.top - Number(d.oy)) / Number(d.k), e.type === 'pointerdown')
  }

  return (
    <div className="flex h-dvh flex-col bg-background">
      <header className={cn('flex flex-wrap items-center gap-x-3 gap-y-2 border-b px-4 py-2.5', embed && 'hidden')}>
        <Link href={caseHref('a1', { ...DEFAULT_VIEW, lang, phase: phase || 1 })} className={buttonVariants({ variant: 'ghost', size: 'sm' })} data-testid="j-back">
          <ArrowLeft data-icon="inline-start" />
          {JS(L, 'back')}
        </Link>
        <div className="mr-auto grid min-w-0">
          <h1 className="truncate text-sm font-semibold">{JS(L, 'title')}</h1>
          <p className="truncate text-xs text-muted-foreground">{JS(L, 'sub', seq.length)}</p>
        </div>
        <Button variant="outline" size="sm" data-testid="j-search" onClick={() => setPal(true)} className="max-sm:order-last max-sm:w-full max-sm:justify-start">
          <Search data-icon="inline-start" />
          <span className="text-muted-foreground">{JS(L, 'palette')}</span>
          <kbd className="ml-2 rounded-md bg-muted px-1.5 text-[11px] text-muted-foreground max-sm:hidden">⌘K</kbd>
        </Button>
        <ToggleGroup variant="outline" size="sm" spacing={0} aria-label={JS(L, 'phase')} value={[String(phase)]} onValueChange={(v: string[]) => v[0] && changeScope(Number(v[0]) as JPhase)}>
          <ToggleGroupItem value="0" data-testid="j-ph0">
            {JS(L, 'ph0')}
          </ToggleGroupItem>
          <ToggleGroupItem value="1" data-testid="j-ph1">
            {JS(L, 'ph1')}
          </ToggleGroupItem>
          <ToggleGroupItem value="2" data-testid="j-ph2">
            {JS(L, 'ph12')}
          </ToggleGroupItem>
        </ToggleGroup>
        {cm.enabled && (
          <Button variant="outline" size="sm" data-testid="j-comments" aria-expanded={listOn} onClick={() => setListOn((v) => !v)}>
            <MessageSquare data-icon="inline-start" />
            {JS(L, 'cTitle')}
            {notesOpen > 0 && <span className="tabular-nums">{notesOpen}</span>}
            {cm.threads.some((t) => !t.resolvedBy && cm.unread(t)) && <NewDot L={L} k="cHasNew" />}
          </Button>
        )}
        <Button variant="outline" size="sm" data-testid="j-expand" onClick={() => setOpen(allOpen ? new Set() : new Set(allBranches))}>
          {allOpen ? <ChevronsDownUp data-icon="inline-start" /> : <ChevronsUpDown data-icon="inline-start" />}
          {JS(L, allOpen ? 'collapse' : 'expand')}
        </Button>
        <ToggleGroup variant="outline" size="sm" spacing={0} aria-label="Language" value={[lang]} onValueChange={(v: string[]) => v[0] && setLang(v[0] as Lang)}>
          <ToggleGroupItem value="ja" data-testid="j-ja">
            <Languages data-icon="inline-start" />
            日本語
          </ToggleGroupItem>
          <ToggleGroupItem value="en" data-testid="j-en">
            English
          </ToggleGroupItem>
        </ToggleGroup>
      </header>

      <div
        ref={vp}
        role="region"
        aria-label={JS(L, 'canvas')}
        data-testid="j-canvas"
        className="relative flex-1 cursor-grab touch-none overflow-hidden bg-muted/40 select-none [&.is-panning]:cursor-grabbing"
      >
        <div ref={world} data-testid="j-world" className="group/w absolute top-0 left-0 origin-top-left" style={{ width: graph.width, height: graph.height }}>
          {graph.lanes.map((l) => (
            <div key={l.id} data-testid="j-lane" data-lane={l.id} className="absolute flex items-baseline gap-3 whitespace-nowrap" style={{ left: l.x, top: l.y }}>
              <h2 className="text-xl font-semibold tracking-tight">{tx(l.title)}</h2>
              <Badge variant={l.phase === 2 ? 'secondary' : 'outline'}>{l.phase ? JS(L, 'phaseBadge', l.phase) : JS(L, 'ph0')}</Badge>
              <p className="text-sm text-muted-foreground">{tx(l.desc)}</p>
            </div>
          ))}

          {graph.boxes
            .filter((b) => b.open)
            .map((b) => (
              <section
                key={b.id}
                data-testid="j-region"
                data-box={b.id}
                aria-label={tx(b.title)}
                className={cn('absolute rounded-3xl bg-muted ring-1 ring-foreground/5', b.error && 'bg-destructive/5 ring-destructive/15')}
                style={{ left: b.x, top: b.y, width: b.w, height: b.h }}
              >
                <header className="flex h-16 items-center gap-2 pr-3 pl-7">
                  {mode === 'rows' && (
                    <Button variant="outline" size="xs" className="bg-background" data-testid="j-region-from" onClick={() => flyTo(b.from)}>
                      {JS(L, 'from')} {b.from.toUpperCase()}
                    </Button>
                  )}
                  <h3 className={cn('truncate text-sm font-medium', b.error && 'text-destructive')}>{tx(b.title)}</h3>
                  <span className="text-xs text-muted-foreground tabular-nums">{JS(L, 'screens', b.count)}</span>
                  <Button variant="ghost" size="icon-sm" className="ml-auto" aria-label={JS(L, 'closeBranch')} data-testid="j-region-x" onClick={() => toggleBranch(b.id)}>
                    <X />
                  </Button>
                </header>
              </section>
            ))}

          <svg aria-hidden className={cn('pointer-events-none absolute inset-0 overflow-visible', taps && 'z-1')} width={graph.width} height={graph.height}>
            <defs>
              {(
                [
                  ['jm', 'text-foreground/30'],
                  ['jm-on', 'text-foreground/80'],
                ] as const
              ).map(([id, c]) => (
                <marker key={id} id={id} viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse" className={c}>
                  <path d="M2 1.5L8.5 5L2 8.5" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
                </marker>
              ))}
            </defs>
            {/* Viền sáng dưới đoạn dây nằm trên ảnh, để dây thấy rõ trên cả màn sáng lẫn màn tối. */}
            {taps && (
              <>
                <clipPath id="j-shots">
                  {graph.nodes.map((n) => (
                    <rect key={n.id} x={n.x} y={n.y + HEAD} width={CW} height={CH} />
                  ))}
                </clipPath>
                <g clipPath="url(#j-shots)">
                  {graph.edges.map((e) => e.tap && <path key={e.key} d={connectorPath(e.points)} fill="none" strokeWidth={5} className="stroke-background" />)}
                </g>
              </>
            )}
            {graph.edges.map((e) => (
              <path
                key={e.key}
                data-edge={e.key}
                data-from={e.from}
                data-to={e.to}
                data-via={e.via?.join(' ')}
                data-tap={e.tap}
                d={connectorPath(e.points, e.full)}
                pathLength={1}
                fill="none"
                strokeWidth={e.spine ? 2 : 1.5}
                markerEnd={e.key.endsWith(':trunk') ? undefined : 'url(#jm)'}
                className={cn(
                  'transition-[opacity,stroke] duration-150 group-[.tracing]/w:opacity-20 [&.on]:opacity-100! [&.on]:stroke-foreground/80',
                  e.spine ? 'stroke-foreground/50' : 'stroke-foreground/30',
                )}
              />
            ))}
            {/* Ẩn khoanh: chấm tròn ở đầu dây vẫn cho biết dây đi từ phần tử nào. */}
            {taps &&
              !ringOn &&
              graph.edges.map((e) => e.tap && <circle key={e.key} data-dot={e.tap} cx={e.points[0][0]} cy={e.points[0][1]} r={3} strokeWidth={1.5} className="fill-foreground stroke-background" />)}
          </svg>

          {graph.edges.map((e) =>
            e.label && e.labelAt ? (
              <span
                key={e.key + ':l'}
                data-label
                data-from={e.from}
                data-to={e.to}
                className="absolute w-[124px] -translate-x-1/2 -translate-y-full pb-1.5 text-center text-xs leading-snug text-balance transition-opacity duration-150 group-[.tracing]/w:opacity-30 [&.on]:opacity-100! [&.on]:text-foreground text-muted-foreground"
                style={{ left: e.labelAt[0], top: e.labelAt[1] }}
              >
                {tx(e.label)}
              </span>
            ) : null,
          )}

          {graph.chips.map((c) => (
            <button
              key={c.branch}
              type="button"
              data-testid="j-chip"
              data-branch={c.branch}
              aria-expanded={c.open}
              onClick={() => toggleBranch(c.branch)}
              className={cn(
                'absolute flex max-w-[200px] items-center gap-1.5 rounded-2xl bg-background px-3 text-left text-xs font-medium shadow-xs ring-1 ring-foreground/10 outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50',
                c.error && 'text-destructive',
                c.open && 'bg-muted',
              )}
              style={{ left: c.x, top: c.y, height: CHIP_H }}
            >
              <span className="min-w-0 truncate">{tx(c.title)}</span>
              <span className="flex-none text-muted-foreground tabular-nums">{c.count}</span>
              {!c.open && notes[`b:${c.branch}`] > 0 && (
                <span data-testid="j-chip-notes" className="flex flex-none items-center gap-1 rounded-full bg-primary px-1.5 text-primary-foreground tabular-nums" aria-label={JS(L, 'cCount', notes[`b:${c.branch}`])}>
                  <MessageSquare className="size-3" />
                  {notes[`b:${c.branch}`]}
                </span>
              )}
              <ChevronDown className={cn('size-3.5 flex-none transition-transform duration-200', !c.open && '-rotate-90')} />
            </button>
          ))}

          {graph.nodes.map((n) => {
            // Màn nhắc lại: cùng ảnh, cùng cách bấm; khung nét đứt và dòng "thuộc luồng" để phân biệt với màn gốc.
            const ref = n.kind === 'ref'
            const id = n.go ?? n.id
            const home = ref ? WHERE[id].lane : undefined
            const state = home ? JS(L, home.id === n.lane ? 'refSame' : 'refOther').replace('{t}', tx(home.title)) : n.state && tx(n.state)
            return (
              <button
                key={n.id}
                type="button"
                data-testid={ref ? 'j-ref' : 'j-card'}
                data-id={id}
                data-node={n.id}
                onClick={() => openDetail(id, n.id)}
                onPointerEnter={() => trace(n.id)}
                onPointerLeave={() => trace(null)}
                onFocus={() => trace(n.id)}
                onBlur={() => trace(null)}
                className="group absolute grid content-start text-left outline-none"
                style={{ left: n.x, top: n.y, width: n.w }}
              >
                <span className={cn('flex flex-col justify-end pb-2', taps && 'pb-4')} style={{ height: HEAD }}>
                  <span className="flex items-baseline gap-1.5">
                    <b className={cn('flex-none text-[11px] font-semibold tabular-nums', n.error ? 'text-destructive' : 'text-muted-foreground')}>{id.toUpperCase()}</b>
                    <span className={cn('text-[13px] leading-[18px] font-medium', state ? 'line-clamp-1' : 'line-clamp-2')}>{title(id)}</span>
                  </span>
                  {state && <span className={cn('truncate text-[11px] leading-4', n.error ? 'text-destructive' : 'text-muted-foreground')}>{state}</span>}
                </span>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={shotOf(id, lang)}
                  alt={title(id)}
                  width={CW}
                  height={CH}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  className={cn(
                    'block bg-muted shadow-sm ring-1 ring-foreground/10 transition-[translate,box-shadow] duration-200 ease-[cubic-bezier(.2,0,0,1)] group-hover:shadow-md group-focus-visible:ring-3 group-focus-visible:ring-ring',
                    !taps && 'group-hover:-translate-y-0.5', // khoanh phần tử đứng yên nên ảnh cũng phải đứng yên
                    n.error && 'ring-destructive/40',
                    ref && 'outline-1 outline-offset-4 outline-foreground/30 outline-dashed',
                    hi === n.id && 'ring-3 ring-primary',
                  )}
                  style={{ width: CW, height: CH }}
                />
                {!ref && notes[id] > 0 && (
                  <span
                    data-testid="j-notes"
                    aria-label={JS(L, 'cCount', notes[id])}
                    className="absolute right-1.5 flex h-6 origin-top-right scale-[var(--inv,1)] items-center gap-1 rounded-full bg-primary px-2 text-xs font-semibold text-primary-foreground tabular-nums shadow-md ring-2 ring-background"
                    style={{ top: HEAD + 6 }}
                  >
                    <MessageSquare className="size-3" />
                    {notes[id]}
                  </span>
                )}
              </button>
            )
          })}

          {taps &&
            rings.map(({ key, node, el, wired, to }) => {
              const b = tapBox(taps[el], node)
              return (
                <span
                  key={key}
                  aria-hidden
                  data-ring={el}
                  data-from={node.id}
                  data-to={[...to].join(' ')}
                  className={cn(
                    'pointer-events-none absolute z-1 outline-2 outline-background ring-2 ring-foreground/70 ring-offset-0 transition-opacity duration-150 group-[.tracing]/w:opacity-25 [&.on]:opacity-100! [&.on]:ring-foreground',
                    !wired && 'opacity-0 group-[.tracing]/w:opacity-0',
                  )}
                  style={{ left: b.x - 1, top: b.y - 1, width: b.w + 2, height: b.h + 2, borderRadius: b.r + 1, outlineOffset: 2 }}
                />
              )
            })}

          {graph.nodes.map((n) =>
            n.go ? (
              <Button
                key={n.id + ':go'}
                variant="outline"
                size="xs"
                data-testid="j-go"
                data-go={n.go}
                className="absolute bg-background"
                style={{ left: n.x, top: n.y + n.h + 12 }}
                onClick={() => flyTo(n.go!)}
              >
                {JS(L, 'go')} {n.go.toUpperCase()}
                <ArrowRight data-icon="inline-end" />
              </Button>
            ) : null,
          )}
        </div>

        {load !== null && (
          <div data-testid="j-loader" aria-live="polite" className="pointer-events-none absolute inset-0 z-20 grid place-items-center bg-background/70">
            <p className="text-sm text-muted-foreground tabular-nums">{JS(L, 'loading', load)}</p>
          </div>
        )}

        {help && !embed && (
          <div data-testid="j-help" data-noscroll className="absolute top-3 left-3 z-10 grid max-w-[min(24rem,calc(100%-24px))] gap-2 rounded-2xl bg-background/95 p-4 text-sm shadow-lg ring-1 ring-foreground/10 backdrop-blur">
            <b className="flex items-center gap-2">
              <Info className="size-4" />
              {JS(L, 'helpT')}
            </b>
            <p className="text-muted-foreground">{JS(L, phase === 0 ? 'helpNow' : 'help')}</p>
            {taps && <p className="text-muted-foreground">{JS(L, ringOn ? 'helpTap' : 'helpDot')}</p>}
            <p className="text-xs text-muted-foreground max-md:hidden">{JS(L, 'keys')}</p>
            <Button size="sm" variant="secondary" className="justify-self-start" onClick={hideHelp} data-testid="j-help-ok">
              {JS(L, 'gotIt')}
            </Button>
          </div>
        )}
        {!help && !embed && (
          <Button variant="outline" size="icon-sm" aria-label={JS(L, 'helpT')} className="absolute top-3 left-3 z-10 bg-background" onClick={() => setHelp(true)} data-testid="j-help-btn">
            <Info />
          </Button>
        )}

        {listOn && cm.enabled && (
          <CommentList
            L={L}
            cm={cm}
            screenTitle={title}
            onClose={() => setListOn(false)}
            onPick={(t) => openDetail(t.screen, t.screen, t.id)}
          />
        )}

        <div ref={miniWrap} data-testid="j-mini" data-noscroll className="absolute bottom-3 left-3 z-10 overflow-hidden rounded-2xl bg-background/95 shadow-sm ring-1 ring-foreground/10 transition-opacity duration-200" style={{ opacity: 0 }}>
          <canvas
            ref={mini}
            role="img"
            aria-label={JS(L, 'map')}
            width={MINI_W}
            height={MINI_H}
            className="block cursor-pointer"
            style={{ width: MINI_W, height: MINI_H }}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId)
              miniScrub(e)
            }}
            onPointerMove={(e) => e.buttons && miniScrub(e)}
          />
        </div>

        <div className="absolute right-3 bottom-3 z-10 flex items-center gap-2" data-noscroll>
          {taps && (
            <Button variant="outline" data-testid="j-ring" className="bg-background shadow-sm" onClick={() => setRingOn((v) => !v)}>
              {ringOn ? <EyeOff data-icon="inline-start" /> : <Eye data-icon="inline-start" />}
              {JS(L, ringOn ? 'ringHide' : 'ringShow')}
            </Button>
          )}
          <div role="group" aria-label={JS(L, 'zoom')} className="flex items-center rounded-full bg-background p-0.5 shadow-sm ring-1 ring-foreground/10">
            <Button variant="ghost" size="icon-sm" aria-label={JS(L, 'zoomOut')} data-testid="j-zout" onClick={() => camera.current?.zoomStep(-1)}>
              <Minus />
            </Button>
            <button
              type="button"
              aria-label={JS(L, 'real')}
              title={JS(L, 'real')}
              data-testid="j-pct"
              onClick={() => camera.current?.reset100()}
              className="h-8 min-w-12 rounded-full px-1 text-xs font-medium tabular-nums outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <span ref={pct} />
            </button>
            <Button variant="ghost" size="icon-sm" aria-label={JS(L, 'zoomIn')} data-testid="j-zin" onClick={() => camera.current?.zoomStep(1)}>
              <Plus />
            </Button>
          </div>
          <Button variant="outline" size="icon" aria-label={JS(L, 'fit')} title={JS(L, 'fit')} data-testid="j-fit" className="bg-background shadow-sm" onClick={() => camera.current?.fit()}>
            <Maximize />
          </Button>
        </div>
      </div>

      {pal && (
        <JourneyPalette
          items={palItems}
          placeholder={JS(L, 'palette')}
          hint={JS(L, 'palHint')}
          empty={JS(L, 'noResult')}
          groups={[JS(L, 'grpScreens'), JS(L, 'grpActions')]}
          onClose={() => setPal(false)}
        />
      )}

      {detail && (
        <JourneyDetail
          key={lang}
          id={detail}
          lang={lang}
          where={dWhere ? [tx(dWhere.lane.title), dWhere.branchTitle && tx(dWhere.branchTitle)].filter(Boolean).join(' / ') : ''}
          seq={seq}
          chips={dChips}
          cardRect={cardRect}
          cm={cm}
          active={active}
          onActive={setActive}
          onGo={openDetail}
          onClose={closeDetail}
        />
      )}
    </div>
  )
}
