'use client'

// Toàn cảnh luồng: canvas kéo, phóng to của mọi màn (ảnh thật), nhánh trạng thái và lỗi, màn chi tiết chạy thật.
// Cách trình bày học từ OffloopHQ/ui-journey-review (MIT), dựng lại bằng shadcn và Lucide, không thêm thư viện.
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  ChevronsDownUp,
  ChevronsUpDown,
  Info,
  Languages,
  Maximize,
  Minus,
  Plus,
  Search,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button, buttonVariants } from '@/components/ui/button'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { CASES, memberNames } from '@/cases/registry'
import { isScreen, journeyOrder, JOURNEY, type JLane, type JText } from '@/data/journey'
import type { UiLang } from '@/i18n/ui'
import { CH, CW, LABEL, layoutJourney, type LNode } from '@/lib/journey-layout'
import { caseHref, DEFAULT_VIEW, type Lang, type Phase } from '@/lib/url-state'
import { cn } from '@/lib/utils'
import { JourneyDetail } from './JourneyDetail'
import { JS } from './strings'

type Cam = { x: number; y: number; k: number }
const KMIN = 0.08
const KMAX = 2
const clampK = (k: number) => Math.min(KMAX, Math.max(KMIN, k))

/** Màn nằm ở làn nào, nhánh nào (để mở nhánh trước khi bay tới, và ghi vị trí trong màn chi tiết). */
function whereIs(lanes: JLane[]) {
  const m: Record<string, { lane: JLane; branch?: string; branchTitle?: JText }> = {}
  for (const lane of lanes) {
    for (const s of lane.spine) if (isScreen(s)) m[s.id] = { lane }
    for (const b of lane.branches) for (const c of b.chains) for (const n of c.nodes) m[n.id] = { lane, branch: b.id, branchTitle: b.title }
  }
  return m
}

export function JourneyView() {
  const sp = useSearchParams()
  const [lang, setLang] = useState<Lang>(sp.get('lang') === 'en' ? 'en' : 'ja')
  const [phase, setPhase] = useState<Phase>(sp.get('phase') === '2' ? 2 : 1)
  const [detail, setDetail] = useState<string | null>(() => {
    const d = sp.get('detail')
    return d && CASES[d] && !CASES[d].doc ? d : null
  })
  const L: UiLang = lang === 'ja' ? 'ja' : 'vi'
  const ja = L === 'ja'
  const tx = (t: JText) => memberNames(ja ? t.ja : t.vi, ja)
  const title = (id: string) => memberNames(ja ? CASES[id].title.ja : CASES[id].title.vi, ja)

  const lanes = useMemo(() => JOURNEY.filter((l) => phase === 2 || l.phase === 1), [phase])
  const where = useMemo(() => whereIs(JOURNEY), [])
  const order = useMemo(() => journeyOrder(lanes), [lanes])
  const [open, setOpen] = useState<Set<string>>(() => {
    const n = sp.get('node')
    const w = n ? whereIs(JOURNEY)[n] : undefined
    return new Set(w?.branch ? [w.branch] : [])
  })
  const lay = useMemo(() => layoutJourney(lanes, open), [lanes, open])
  const allBranches = useMemo(() => lanes.flatMap((l) => l.branches.map((b) => b.id)), [lanes])
  const allOpen = allBranches.every((b) => open.has(b))

  // Camera
  const vp = useRef<HTMLDivElement>(null)
  const [cam, setCam] = useState<Cam>({ x: 0, y: 0, k: 0.5 })
  const [vs, setVs] = useState({ w: 1200, h: 800 })
  const [anim, setAnim] = useState(false)
  const [hi, setHi] = useState<string | null>(null)
  const camRef = useRef(cam)
  useLayoutEffect(() => {
    camRef.current = cam
  }, [cam])
  const size = () => ({ w: vp.current?.clientWidth ?? 1200, h: vp.current?.clientHeight ?? 800 })

  const animate = useCallback((c: Cam) => {
    camRef.current = c
    setAnim(true)
    setCam(c)
    window.setTimeout(() => setAnim(false), 320)
  }, [])
  const zoomAt = useCallback(
    (px: number, py: number, f: number, smooth = false) => {
      const c = camRef.current
      const k = clampK(c.k * f)
      const n = { k, x: px - ((px - c.x) * k) / c.k, y: py - ((py - c.y) * k) / c.k }
      if (smooth) animate(n)
      else {
        camRef.current = n
        setCam(n)
      }
    },
    [animate],
  )
  const fitAll = useCallback(() => {
    const { w, h } = size()
    // Vừa bề ngang (cao quá thì bắt đầu từ trên, cuộn xuống để xem tiếp): thu cả chiều cao thì chữ quá nhỏ khi mở hết nhánh.
    const k = clampK(Math.min(1, (w - 32) / lay.width))
    animate({ k, x: Math.max(16, (w - lay.width * k) / 2), y: Math.max(8, (h - lay.height * k) / 2) })
  }, [lay.width, lay.height, animate])
  const centerCam = (n: LNode, k: number): Cam => {
    const { w, h } = size()
    const kk = clampK(Math.min(k, (h - 64) / (n.h + LABEL)))
    return { k: kk, x: w / 2 - (n.x + n.w / 2) * kk, y: h / 2 - (n.y - LABEL / 2 + n.h / 2) * kk }
  }
  const hiTimer = useRef(0)
  /** Mở nhánh (và phase 2) nếu cần, tính bố cục mới ngay rồi bay tới màn. */
  const flyTo = (id: string, smooth = true) => {
    const w = where[id]
    const ph: Phase = w?.lane.phase === 2 ? 2 : phase
    const op = w?.branch && !open.has(w.branch) ? new Set(open).add(w.branch) : open
    if (ph !== phase) setPhase(ph)
    if (op !== open) setOpen(op)
    const n = layoutJourney(JOURNEY.filter((l) => ph === 2 || l.phase === 1), op).nodes.find((x) => x.id === id)
    if (!n) return
    const c = centerCam(n, Math.max(camRef.current.k, 0.75))
    if (smooth) animate(c)
    else {
      camRef.current = c
      setCam(c)
    }
    setHi(id)
    window.clearTimeout(hiTimer.current)
    hiTimer.current = window.setTimeout(() => setHi(null), 2400)
  }

  // Lần đầu: đo khung, vừa bề ngang và bắt đầu từ trên cùng (hoặc bay tới ?node=).
  // Kích thước khung chỉ biết sau khi DOM có, nên đặt camera trong layout effect.
  /* eslint-disable react-hooks/set-state-in-effect */
  useLayoutEffect(() => {
    const el = vp.current
    if (!el) return
    const measure = () => setVs({ w: el.clientWidth, h: el.clientHeight })
    measure()
    const node = sp.get('node')
    if (node && where[node]) flyTo(node, false)
    else {
      // Màn hẹp (điện thoại): không thu cả bề ngang (chữ quá nhỏ), bắt đầu ở 45% từ góc trái.
      const k = clampK(Math.min(1, Math.max((el.clientWidth - 32) / lay.width, el.clientWidth < 768 ? 0.45 : 0)))
      const c = { k, x: Math.max(16, (el.clientWidth - lay.width * k) / 2), y: 8 }
      camRef.current = c
      setCam(c)
    }
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
    // Đo DOM một lần lúc mở trang.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  /* eslint-enable react-hooks/set-state-in-effect */

  // Link: ?lang=en&phase=2&detail=a8 (giữ trạng thái để gửi cho người khác).
  useEffect(() => {
    document.documentElement.lang = ja ? 'ja' : 'vi'
    document.title = `${JS(L, 'title')} · MGA Live`
  }, [ja, L])
  const urlFor = useCallback(
    (d: string | null) => {
      const q = new URLSearchParams()
      if (lang === 'en') q.set('lang', 'en')
      if (phase === 2) q.set('phase', '2')
      if (d) q.set('detail', d)
      const s = q.toString()
      return `${window.location.pathname}${s ? `?${s}` : ''}`
    },
    [lang, phase],
  )
  const pushed = useRef(false)
  useEffect(() => {
    window.history.replaceState(window.history.state, '', urlFor(detail))
    // detail tự quản lý lịch sử bên dưới
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang, phase])
  useEffect(() => {
    const pop = () => {
      pushed.current = false
      const d = new URLSearchParams(window.location.search).get('detail')
      setDetail(d && CASES[d] ? d : null)
    }
    window.addEventListener('popstate', pop)
    return () => window.removeEventListener('popstate', pop)
  }, [])
  const openDetail = useCallback(
    (id: string) => {
      if (detail) window.history.replaceState(window.history.state, '', urlFor(id))
      else {
        window.history.pushState(window.history.state, '', urlFor(id))
        pushed.current = true
      }
      setDetail(id)
    },
    [detail, urlFor],
  )
  const closeDetail = () => {
    const id = detail
    if (pushed.current) {
      pushed.current = false
      window.history.back()
    } else window.history.replaceState(window.history.state, '', urlFor(null))
    setDetail(null)
    if (id) flyTo(id)
  }

  // Kéo, cuộn, chụm hai ngón
  const ptr = useRef(new Map<number, { x: number; y: number }>())
  const drag = useRef({ moved: false, sx: 0, sy: 0, pinch: 0 })
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return
    ptr.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (ptr.current.size === 1) drag.current = { moved: false, sx: e.clientX, sy: e.clientY, pinch: 0 }
  }
  const onPointerMove = (e: React.PointerEvent) => {
    const p = ptr.current.get(e.pointerId)
    if (!p) return
    const pts = [...ptr.current.values()]
    if (pts.length === 2) {
      const r = vp.current!.getBoundingClientRect()
      const [a, b] = pts
      const d0 = Math.hypot(a.x - b.x, a.y - b.y)
      ptr.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
      const [a2, b2] = [...ptr.current.values()]
      const d1 = Math.hypot(a2.x - b2.x, a2.y - b2.y)
      const mx = (a2.x + b2.x) / 2 - r.left
      const my = (a2.y + b2.y) / 2 - r.top
      drag.current.moved = true
      if (d0 > 0) zoomAt(mx, my, d1 / d0)
      return
    }
    const dx = e.clientX - p.x
    const dy = e.clientY - p.y
    ptr.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (!drag.current.moved && Math.hypot(e.clientX - drag.current.sx, e.clientY - drag.current.sy) < 5) return
    if (!drag.current.moved) {
      drag.current.moved = true
      vp.current?.setPointerCapture(e.pointerId)
    }
    setCam((c) => ({ ...c, x: c.x + dx, y: c.y + dy }))
  }
  const onPointerUp = (e: React.PointerEvent) => {
    ptr.current.delete(e.pointerId)
  }
  useEffect(() => {
    const el = vp.current
    if (!el) return
    const wheel = (e: WheelEvent) => {
      if ((e.target as HTMLElement).closest('[data-noscroll]')) return
      e.preventDefault()
      const r = el.getBoundingClientRect()
      if (e.ctrlKey || e.metaKey) zoomAt(e.clientX - r.left, e.clientY - r.top, Math.exp(-e.deltaY * 0.01))
      else setCam((c) => ({ ...c, x: c.x - e.deltaX, y: c.y - e.deltaY }))
    }
    el.addEventListener('wheel', wheel, { passive: false })
    return () => el.removeEventListener('wheel', wheel)
  }, [zoomAt])

  // Phím tắt
  const searchRef = useRef<HTMLInputElement>(null)
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (detail) return
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        searchRef.current?.focus()
        return
      }
      const t = e.target as HTMLElement
      if (t.closest('input, textarea, [contenteditable]') || e.metaKey || e.ctrlKey || e.altKey) return
      const { w, h } = size()
      if (e.key === '/') {
        e.preventDefault()
        searchRef.current?.focus()
      } else if (e.key === '+' || e.key === '=') zoomAt(w / 2, h / 2, 1.25, true)
      else if (e.key === '-' || e.key === '_') zoomAt(w / 2, h / 2, 0.8, true)
      else if (e.key === '0') fitAll()
      else if (e.key === '1') zoomAt(w / 2, h / 2, 1 / camRef.current.k, true)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [detail, zoomAt, fitAll])

  // Tìm màn
  const [q, setQ] = useState('')
  const [qi, setQi] = useState(0)
  const [qOpen, setQOpen] = useState(false)
  const results = useMemo(() => {
    const n = q.trim().toLowerCase()
    if (!n) return []
    const ids = journeyOrder(JOURNEY)
    return ids
      .filter((id) => {
        const c = CASES[id]
        const w = where[id]
        const hay = [id, c.title.vi, c.title.ja, memberNames(ja ? c.title.ja : c.title.vi, ja), w?.lane.title.vi, w?.lane.title.ja, w?.branchTitle?.vi, w?.branchTitle?.ja]
          .join(' ')
          .toLowerCase()
        return hay.includes(n)
      })
      .slice(0, 8)
  }, [q, where, ja])
  const pick = (id: string) => {
    setQ('')
    setQOpen(false)
    searchRef.current?.blur()
    flyTo(id)
  }

  // Hướng dẫn (ẩn khi đã bấm Đã hiểu)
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

  const toggleBranch = (b: string) =>
    setOpen((o) => {
      const n = new Set(o)
      if (n.has(b)) n.delete(b)
      else n.add(b)
      return n
    })
  const clickGuard = (e: React.MouseEvent) => {
    if (drag.current.moved) {
      e.stopPropagation()
      e.preventDefault()
      drag.current.moved = false
    }
  }

  const screens = order.length
  const dIdx = detail ? order.indexOf(detail) : -1
  const dWhere = detail ? where[detail] : undefined

  // Bản đồ thu nhỏ
  const MW = 176
  const mk = Math.min(MW / lay.width, 200 / lay.height)
  const { w: vw, h: vh } = vs
  const mini = { x: (-cam.x / cam.k) * mk, y: (-cam.y / cam.k) * mk, w: (vw / cam.k) * mk, h: (vh / cam.k) * mk }
  const miniGo = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const gx = (e.clientX - r.left) / mk
    const gy = (e.clientY - r.top) / mk
    setCam((c) => ({ ...c, x: vw / 2 - gx * c.k, y: vh / 2 - gy * c.k }))
  }

  return (
    <div className="flex h-dvh flex-col bg-background">
      <header className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b px-4 py-2.5">
        <Link href={caseHref('a1', { ...DEFAULT_VIEW, lang, phase })} className={buttonVariants({ variant: 'ghost', size: 'sm' })} data-testid="j-back">
          <ArrowLeft data-icon="inline-start" />
          {JS(L, 'back')}
        </Link>
        <div className="mr-auto grid min-w-0">
          <h1 className="truncate text-base font-semibold tracking-tight md:text-xl">{JS(L, 'title')}</h1>
          <p className="text-xs text-muted-foreground">{JS(L, 'sub', screens)}</p>
        </div>

        <div className="relative w-full sm:w-64">
          <InputGroup>
            <InputGroupAddon>
              <Search />
            </InputGroupAddon>
            <InputGroupInput
              ref={searchRef}
              type="search"
              value={q}
              data-testid="j-search"
              role="combobox"
              aria-expanded={qOpen && !!q}
              aria-controls="j-results"
              aria-label={JS(L, 'search')}
              placeholder={JS(L, 'search')}
              autoComplete="off"
              onFocus={() => setQOpen(true)}
              onBlur={() => window.setTimeout(() => setQOpen(false), 150)}
              onChange={(e) => {
                setQ(e.target.value)
                setQi(0)
                setQOpen(true)
              }}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown') setQi((i) => Math.min(results.length - 1, i + 1))
                else if (e.key === 'ArrowUp') setQi((i) => Math.max(0, i - 1))
                else if (e.key === 'Enter' && results[qi]) pick(results[qi])
                else if (e.key === 'Escape') {
                  setQ('')
                  e.currentTarget.blur()
                }
              }}
            />
          </InputGroup>
          {qOpen && q && (
            <ul
              id="j-results"
              role="listbox"
              className="absolute top-full right-0 left-0 z-40 mt-1 grid max-h-80 overflow-y-auto rounded-3xl bg-popover p-1 text-popover-foreground shadow-lg ring-1 ring-foreground/10"
            >
              {results.length === 0 && <li className="px-3 py-2 text-sm text-muted-foreground">{JS(L, 'noResult')}</li>}
              {results.map((id, i) => (
                <li key={id} role="option" aria-selected={i === qi}>
                  <button
                    type="button"
                    data-testid="j-result"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => pick(id)}
                    className={cn('flex w-full items-baseline gap-2 rounded-2xl px-3 py-2 text-left text-sm', i === qi && 'bg-accent text-accent-foreground')}
                  >
                    <b className="w-8 flex-none text-xs tabular-nums">{id.toUpperCase()}</b>
                    <span className="min-w-0 flex-1">
                      {title(id)}
                      <small className="block text-xs text-muted-foreground">
                        {tx(where[id].lane.title)}
                        {where[id].branchTitle && ` / ${tx(where[id].branchTitle!)}`}
                      </small>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <ToggleGroup
          variant="outline"
          size="sm"
          spacing={0}
          aria-label={JS(L, 'phase')}
          value={[String(phase)]}
          onValueChange={(v: string[]) => v[0] && setPhase(v[0] === '2' ? 2 : 1)}
        >
          <ToggleGroupItem value="1" data-testid="j-ph1">
            {JS(L, 'ph1')}
          </ToggleGroupItem>
          <ToggleGroupItem value="2" data-testid="j-ph2">
            {JS(L, 'ph12')}
          </ToggleGroupItem>
        </ToggleGroup>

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
        className="relative flex-1 cursor-grab touch-none overflow-hidden bg-muted/50 select-none active:cursor-grabbing"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onClickCapture={clickGuard}
      >
        <div
          data-testid="j-world"
          className="absolute top-0 left-0 origin-top-left"
          style={{
            width: lay.width,
            height: lay.height,
            transform: `translate(${cam.x}px, ${cam.y}px) scale(${cam.k})`,
            transition: anim ? 'transform 300ms cubic-bezier(.2,0,0,1)' : undefined,
          }}
        >
          {lay.lanes.map((l) => (
            <section
              key={l.id}
              data-testid="j-lane"
              data-lane={l.id}
              className="absolute rounded-4xl bg-background shadow-md ring-1 ring-foreground/5"
              style={{ left: l.x - 36, top: l.y, width: l.w + 72, height: l.h }}
            >
              <header className="flex items-baseline gap-3 px-6 pt-5">
                <h2 className="text-xl font-semibold tracking-tight">{tx(l.title)}</h2>
                <Badge variant={l.phase === 2 ? 'secondary' : 'outline'}>{JS(L, 'phaseBadge', l.phase)}</Badge>
                <p className="truncate text-sm text-muted-foreground">{tx(l.desc)}</p>
              </header>
            </section>
          ))}

          <svg aria-hidden className="pointer-events-none absolute inset-0 overflow-visible" width={lay.width} height={lay.height}>
            <defs>
              <marker id="j-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M0 1L9 5L0 9z" className="fill-muted-foreground" />
              </marker>
              <marker id="j-arr-e" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M0 1L9 5L0 9z" className="fill-destructive" />
              </marker>
            </defs>
            {lay.edges.map((e) => (
              <path
                key={e.key}
                d={e.d}
                fill="none"
                strokeWidth={1.75}
                strokeLinejoin="round"
                strokeDasharray={e.error ? '6 5' : undefined}
                className={e.error ? 'stroke-destructive' : 'stroke-muted-foreground/60'}
                markerEnd={e.key.endsWith(':trunk') ? undefined : `url(#${e.error ? 'j-arr-e' : 'j-arr'})`}
              />
            ))}
          </svg>

          {lay.edges.map((e) =>
            e.label ? (
              <span
                key={e.key + 'l'}
                className={cn(
                  'absolute text-xs leading-tight',
                  e.error ? 'text-destructive' : 'text-muted-foreground',
                  e.key.includes(':drop') ? 'text-left' : '-translate-y-full text-center',
                )}
                style={{ left: e.lx, top: e.ly, width: e.lw }}
              >
                {tx(e.label)}
              </span>
            ) : null,
          )}

          {lay.chips.map((c) => (
            <button
              key={c.branch}
              type="button"
              data-testid="j-chip"
              data-branch={c.branch}
              aria-expanded={c.open}
              onClick={() => toggleBranch(c.branch)}
              className={cn(
                'absolute flex items-center gap-1.5 rounded-full border bg-background px-3 text-left text-xs font-medium outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/30',
                c.error && 'border-destructive/30 text-destructive',
                c.open && 'bg-muted',
              )}
              style={{ left: c.x, top: c.y, width: c.w, height: c.h }}
            >
              <ChevronRight className={cn('size-3.5 flex-none transition-transform', c.open && 'rotate-90')} />
              <span className="min-w-0 flex-1 truncate">{tx(c.title)}</span>
              <span className="flex-none text-muted-foreground tabular-nums">{c.count}</span>
            </button>
          ))}

          {lay.nodes.map((n) =>
            n.kind === 'screen' ? (
              <button
                key={n.key}
                type="button"
                data-testid="j-card"
                data-id={n.id}
                onClick={() => openDetail(n.id!)}
                className="group absolute grid text-left outline-none"
                style={{ left: n.x, top: n.y - LABEL, width: n.w }}
              >
                <span className="flex items-end gap-1.5 pb-2" style={{ height: LABEL }}>
                  <Badge variant={n.error ? 'destructive' : 'outline'} className="flex-none tabular-nums">
                    {n.id!.toUpperCase()}
                  </Badge>
                  <span className="line-clamp-2 text-sm leading-tight font-medium">{title(n.id!)}</span>
                </span>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/journey/${lang}/${n.id}.webp`}
                  alt={title(n.id!)}
                  width={CW}
                  height={CH}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  className={cn(
                    'block rounded-[28px] bg-muted shadow-md ring-1 ring-foreground/10 transition-shadow group-hover:ring-2 group-hover:ring-primary group-focus-visible:ring-3 group-focus-visible:ring-ring',
                    n.error && 'ring-destructive/40',
                    hi === n.id && 'ring-4 ring-primary',
                  )}
                  style={{ width: CW, height: CH }}
                />
              </button>
            ) : (
              <div
                key={n.key}
                data-testid="j-text"
                className="absolute flex flex-col justify-between rounded-2xl border border-dashed bg-background p-3"
                style={{ left: n.x, top: n.y, width: n.w, height: n.h }}
              >
                <span className="text-sm leading-snug">{tx(n.text!)}</span>
                {n.go && (
                  <Button variant="outline" size="xs" className="self-start" onClick={() => flyTo(n.go!)}>
                    {JS(L, 'go')} {n.go.toUpperCase()}
                    <ArrowRight data-icon="inline-end" />
                  </Button>
                )}
              </div>
            ),
          )}
        </div>

        {help && (
          <div data-testid="j-help" data-noscroll className="absolute top-3 left-3 z-10 grid max-w-[min(24rem,calc(100%-24px))] gap-2 rounded-2xl bg-background/95 p-4 text-sm shadow-lg ring-1 ring-foreground/10 backdrop-blur">
            <b className="flex items-center gap-2">
              <Info className="size-4" />
              {JS(L, 'helpT')}
            </b>
            <p className="text-muted-foreground">{JS(L, 'help')}</p>
            <p className="text-xs text-muted-foreground max-md:hidden">{JS(L, 'keys')}</p>
            <Button size="sm" variant="secondary" className="justify-self-start" onClick={hideHelp} data-testid="j-help-ok">
              {JS(L, 'gotIt')}
            </Button>
          </div>
        )}
        {!help && (
          <Button variant="outline" size="icon-sm" aria-label={JS(L, 'helpT')} className="absolute top-3 left-3 z-10 bg-background" onClick={() => setHelp(true)} data-testid="j-help-btn">
            <Info />
          </Button>
        )}

        <div
          data-testid="j-mini"
          data-noscroll
          role="img"
          aria-label={JS(L, 'map')}
          className="absolute bottom-3 left-3 z-10 cursor-pointer overflow-hidden rounded-xl bg-background/95 shadow-md ring-1 ring-foreground/10 max-sm:hidden"
          style={{ width: lay.width * mk, height: lay.height * mk }}
          onPointerDown={(e) => {
            e.stopPropagation()
            miniGo(e)
          }}
        >
          {lay.lanes.map((l) => (
            <span key={l.id} className="absolute rounded-sm bg-muted" style={{ left: (l.x - 36) * mk, top: l.y * mk, width: (l.w + 72) * mk, height: l.h * mk }} />
          ))}
          {lay.nodes.map((n) => (
            <span
              key={n.key}
              className={cn('absolute rounded-[1px]', n.error ? 'bg-destructive/60' : 'bg-foreground/30')}
              style={{ left: n.x * mk, top: n.y * mk, width: Math.max(1, n.w * mk), height: Math.max(1, n.h * mk) }}
            />
          ))}
          <span className="absolute rounded-sm border-2 border-primary" style={{ left: mini.x, top: mini.y, width: mini.w, height: mini.h }} />
        </div>

        <div role="group" aria-label={JS(L, 'zoomIn')} data-noscroll className="absolute right-3 bottom-3 z-10 flex items-center gap-1 rounded-full bg-background/95 p-1 shadow-md ring-1 ring-foreground/10">
          <Button variant="ghost" size="icon-sm" aria-label={JS(L, 'zoomOut')} data-testid="j-zout" onClick={() => zoomAt(vw / 2, vh / 2, 0.8, true)}>
            <Minus />
          </Button>
          <Button variant="ghost" size="sm" className="min-w-14 tabular-nums" aria-label={JS(L, 'real')} data-testid="j-pct" onClick={() => zoomAt(vw / 2, vh / 2, 1 / cam.k, true)}>
            {Math.round(cam.k * 100)}%
          </Button>
          <Button variant="ghost" size="icon-sm" aria-label={JS(L, 'zoomIn')} data-testid="j-zin" onClick={() => zoomAt(vw / 2, vh / 2, 1.25, true)}>
            <Plus />
          </Button>
          <Button variant="ghost" size="icon-sm" aria-label={JS(L, 'fit')} data-testid="j-fit" onClick={fitAll}>
            <Maximize />
          </Button>
        </div>
      </div>

      {detail && (
        <JourneyDetail
          id={detail}
          lang={lang}
          where={dWhere ? [tx(dWhere.lane.title), dWhere.branchTitle && tx(dWhere.branchTitle)].filter(Boolean).join(' / ') : ''}
          prev={dIdx > 0 ? order[dIdx - 1] : undefined}
          next={dIdx >= 0 && dIdx < order.length - 1 ? order[dIdx + 1] : undefined}
          onGo={openDetail}
          onClose={closeDetail}
        />
      )}
    </div>
  )
}

