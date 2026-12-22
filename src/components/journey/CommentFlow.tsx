'use client'

// Luồng ghim bình luận dùng chung cho màn chi tiết /journey (ảnh tĩnh) và trang case (điện thoại chạy thật).
// v3.21 (Linh chọn phương án A, làm như Figma): viết, đọc, trả lời trong khung mở ngay cạnh ghim; bảng bên phải chỉ là danh sách.
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { ChevronRight, Eye, EyeOff, MessageSquarePlus, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { UiLang } from '@/i18n/ui'
import type { Comments } from '@/lib/comments/client'
import { BASE_SPOT, type Scope, type Spot, type Thread } from '@/lib/comments/types'
import { cn } from '@/lib/utils'
import { Avatar, Composer, initial, InternalAccess, ListMenu, NewDot, ThreadRow, ThreadView, useListPrefs } from './CommentParts'
import { JS } from './strings'

type Draft = { x: number; y: number; spot: Spot }
// Ẩn ghim (Shift + C): giữ khi chuyển màn.
let keepHidden = false

export function useCommentFlow({ cm, screen, active, onActive, onOpen }: { cm: Comments; screen: string; active: string | null; onActive: (id: string | null) => void; onOpen?: () => void }) {
  const threads = cm.threads.filter((t) => t.screen === screen)
  const [placing, setPlacing] = useState(false)
  const [draft, setDraft] = useState<Draft | null>(null)
  /** Chữ đang viết: giữ lại khi đổi chỗ ghim, huỷ nhầm hoặc sang màn khác. */
  const [text, setText] = useState('')
  // Người nội bộ: mặc định chỉ nội bộ, muốn khách thấy thì phải tự chọn.
  const [scope, setScope] = useState<Scope>('internal')
  const [seeDone, setSeeDone] = useState(false)
  const [of, setOf] = useState(screen)
  if (of !== screen) {
    // Đổi màn: bỏ chỗ ghim đang chọn.
    setOf(screen)
    setDraft(null)
    setPlacing(false)
  }
  const [hidden, setHiddenState] = useState(keepHidden)
  const setHidden = (v: boolean) => {
    keepHidden = v
    setHiddenState(v)
  }
  /** Đang rê chuột: từ ghim thì hiện khung xem nhanh, từ danh sách thì chỉ làm nổi ghim. */
  const [hover, setHover] = useState<{ id: string; from: 'pin' | 'list' } | null>(null)
  /** Ghim đang kéo, hoặc vừa thả và đang lưu. */
  const [moving, setMoving] = useState<{ id: string; x: number; y: number } | null>(null)
  const [moveErr, setMoveErr] = useState(false)
  useEffect(() => {
    if (!moveErr) return
    const t = window.setTimeout(() => setMoveErr(false), 5000)
    return () => window.clearTimeout(t)
  }, [moveErr])
  const pick = (t: string | null) => {
    setDraft(null)
    setPlacing(false)
    setHover(null)
    if (t) {
      setHidden(false)
      onOpen?.()
    }
    onActive(t)
  }
  return {
    cm,
    screen,
    active,
    threads,
    openN: threads.filter((t) => !t.resolvedBy).length,
    listed: [...threads.filter((t) => !t.resolvedBy || t.id === active), ...(seeDone ? threads.filter((t) => t.resolvedBy && t.id !== active) : [])],
    doneN: threads.filter((t) => t.resolvedBy && t.id !== active).length,
    seeDone,
    setSeeDone,
    placing,
    draft,
    text,
    setText,
    scope,
    setScope,
    pick,
    start: () => {
      pick(null)
      setHidden(false)
      setPlacing(true)
      onOpen?.()
    },
    hidden,
    /** Ẩn thì đóng luôn việc đang mở. */
    toggleHidden: () => {
      if (!hidden) pick(null)
      setHidden(!hidden)
    },
    hover,
    setHover,
    moving,
    setMoving,
    moveErr,
    dropPin: async (m: { id: string; x: number; y: number }) => {
      setMoveErr(false)
      const r = await cm.move(m.id, m.x, m.y)
      setMoving(null)
      if (!r.ok) setMoveErr(true)
    },
    stop: () => setPlacing(false),
    clearDraft: () => setDraft(null),
    /** Chọn chỗ theo tỉ lệ trên khung r; trả false khi bấm ra ngoài khung. */
    place: (e: { clientX: number; clientY: number }, r: DOMRect, spot: Spot = BASE_SPOT) => {
      const x = (e.clientX - r.left) / r.width
      const y = (e.clientY - r.top) / r.height
      if (x < 0 || x > 1 || y < 0 || y > 1) return false
      setDraft({ x, y, spot })
      setPlacing(false)
      return true
    },
    send: async () => {
      const r = await cm.add({ screen, x: draft!.x, y: draft!.y, ...draft!.spot, scope: cm.internal ? scope : 'client', body: text })
      if (r.ok) {
        setText('')
        setDraft(null)
        onActive(r.id ?? null)
      }
      return r
    },
    /** Esc: thoát việc đang làm (ghim, viết, đang mở một bình luận). Trả false khi không có gì để thoát. */
    escape: () => {
      if (!placing && !draft && !active) return false
      pick(null)
      return true
    },
  }
}
export type CommentFlow = ReturnType<typeof useCommentFlow>

/** Lớp ghim trùng khít màn. k: độ phóng của màn, ghim chia lại cho k để giữ nguyên cỡ. show: ghim nào khớp với màn đang hiện. */
export function PinLayer({ L, flow, show, k, className, style, onPlace }: { L: UiLang; flow: CommentFlow; show: (t: Spot) => boolean; k: number; className?: string; style: CSSProperties; onPlace?: (e: React.PointerEvent<HTMLDivElement>) => void }) {
  const { cm, active, placing, draft, moving, hover } = flow
  const layer = useRef<HTMLDivElement>(null)
  const drag = useRef<{ id: string; px: number; py: number; x: number; y: number; on: boolean } | null>(null)
  const dragged = useRef(false)
  const at = (e: React.PointerEvent) => {
    const d = drag.current!
    const r = layer.current!.getBoundingClientRect()
    const clamp = (v: number) => Math.min(1, Math.max(0, v))
    return { id: d.id, x: clamp(d.x + (e.clientX - d.px) / r.width), y: clamp(d.y + (e.clientY - d.py) / r.height) }
  }
  return (
    <div
      ref={layer}
      data-chrome
      data-testid="c-pins"
      onPointerDown={placing ? onPlace : undefined}
      className={cn('absolute', placing && 'ring-3 ring-primary', placing && onPlace ? 'pointer-events-auto cursor-crosshair touch-none' : 'pointer-events-none', className)}
      style={style}
    >
      {!flow.hidden &&
        flow.listed.filter(show).map((t) => {
          const p = moving?.id === t.id ? moving : t
          const big = t.id === active || t.id === hover?.id
          const movable = cm.internal || t.mine
          return (
            <button
              key={t.id}
              type="button"
              data-testid="c-pin"
              data-id={t.id}
              aria-pressed={t.id === active}
              aria-label={`${JS(L, 'cTitle')}: ${t.name}${cm.unread(t) ? `, ${JS(L, 'cIsNew')}` : ''}`}
              onPointerEnter={(e) => e.pointerType === 'mouse' && flow.setHover({ id: t.id, from: 'pin' })}
              onPointerLeave={() => flow.setHover(null)}
              onFocus={(e) => e.currentTarget.matches(':focus-visible') && flow.setHover({ id: t.id, from: 'pin' })}
              onBlur={() => flow.setHover(null)}
              onPointerDown={(e) => {
                e.stopPropagation()
                dragged.current = false
                if (!movable || e.button !== 0 || moving) return
                drag.current = { id: t.id, px: e.clientX, py: e.clientY, x: t.x, y: t.y, on: false }
                e.currentTarget.setPointerCapture(e.pointerId)
              }}
              onPointerMove={(e) => {
                const d = drag.current
                if (!d) return
                // Quá 4 px mới là kéo, để bấm hơi trượt tay vẫn là bấm.
                if (!d.on && Math.hypot(e.clientX - d.px, e.clientY - d.py) < 4) return
                d.on = dragged.current = true
                flow.setMoving(at(e))
              }}
              onPointerUp={(e) => {
                if (drag.current?.on) {
                  const m = at(e)
                  flow.setMoving(m)
                  void flow.dropPin(m)
                }
                drag.current = null
              }}
              onPointerCancel={() => {
                if (drag.current?.on) flow.setMoving(null)
                drag.current = null
              }}
              onDoubleClick={(e) => e.stopPropagation()}
              onClick={() => {
                if (dragged.current) dragged.current = false
                else flow.pick(t.id === active ? null : t.id)
              }}
              className={cn(
                // Đầu nhọn (góc trái dưới) nằm đúng điểm đã bấm, thân ghim không che điểm đó.
                'pointer-events-auto absolute grid size-7 origin-bottom-left -translate-y-full cursor-pointer place-items-center rounded-full rounded-bl-none text-xs font-semibold shadow-md ring-2 ring-background transition-[scale] duration-150 outline-none after:absolute after:-inset-2 hover:z-[1] focus-visible:ring-ring',
                t.resolvedBy ? 'bg-muted text-foreground' : t.scope === 'internal' ? 'bg-foreground text-background' : 'bg-primary text-primary-foreground',
                movable && 'touch-none',
                moving?.id === t.id && 'cursor-grabbing',
                big && 'z-[2]',
                t.id === active && 'ring-4',
              )}
              style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%`, scale: String((big ? 1.25 : 1) / k) }}
            >
              {initial(t.name)}
              {cm.unread(t) && <NewDot L={L} className="absolute -top-0.5 -right-0.5 size-2.5 ring-2 ring-background" />}
            </button>
          )
        })}
      {draft && (
        <span
          data-testid="c-draft"
          className="absolute grid size-8 origin-bottom-left -translate-y-full place-items-center rounded-full rounded-bl-none bg-primary text-primary-foreground shadow-md ring-2 ring-background"
          style={{ left: `${draft.x * 100}%`, top: `${draft.y * 100}%`, scale: String(1 / k) }}
        >
          <MessageSquarePlus className="size-4" />
        </span>
      )}
    </div>
  )
}

const NARROW = 768
const find = (sel: string) => [...document.querySelectorAll<HTMLElement>(sel)].find((e) => e.getClientRects().length)

/** Khung nổi bám theo ghim (ghim đi theo máy, ảnh phóng to, cuộn trang). Dưới 768 là tấm trượt từ đáy. */
function Beside({ anchor, className, children, ...p }: { anchor: string } & React.ComponentProps<'div'>) {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    let raf = 0
    let was = ''
    const put = () => {
      raf = requestAnimationFrame(put)
      const el = ref.current
      if (!el) return
      let to = ''
      if (window.innerWidth >= NARROW) {
        const G = 12
        const pin = find(anchor)
        const a = (pin ?? find('[data-testid=c-pins]'))?.getBoundingClientRect()
        const w = el.offsetWidth
        const h = el.offsetHeight
        const vw = window.innerWidth
        const vh = window.innerHeight
        let x = a ? a.right + G : (vw - w) / 2
        if (a && x + w > vw - G) x = a.left - G - w
        x = Math.max(G, Math.min(x, vw - w - G))
        const y = Math.max(G, Math.min(a ? a.top : vh / 4, vh - h - G))
        to = `translate(${Math.round(x)}px, ${Math.round(y)}px)`
      }
      if (to !== was) el.style.transform = was = to
    }
    put()
    return () => cancelAnimationFrame(raf)
  }, [anchor])
  return (
    <div ref={ref} data-comment-ui className={cn('fixed top-0 left-0 z-50 rounded-3xl bg-popover text-popover-foreground shadow-xl ring-1 ring-foreground/10', className)} {...p}>
      {children}
    </div>
  )
}

/** Khung cạnh ghim: viết mới, cả chuỗi đang mở, hoặc xem nhanh khi rê chuột. Đặt ngoài vùng ảnh, vùng máy để không bị phóng theo. */
export function PinPopup({ L, flow, linkOf, note, reveal }: { L: UiLang; flow: CommentFlow; linkOf: (t: Thread) => string; note?: (t: Thread) => ReactNode; /** Cuộn trang tới ghim khi mở từ danh sách hoặc link. */ reveal?: boolean }) {
  const { cm, active, draft, hover, threads } = flow
  const thread = threads.find((t) => t.id === active)
  const gone = !!active && cm.ready && !thread
  const peek = hover?.from === 'pin' && !flow.moving && !flow.placing && hover.id !== active ? threads.find((t) => t.id === hover.id) : undefined
  const open = cm.enabled && (!!draft || !!thread || gone)

  // Bấm lên máy, lên ảnh hoặc vùng trống quanh đó thì đóng, như Figma (thanh công cụ, danh sách thì không). Đang viết bình luận mới mà đã có chữ thì giữ.
  const away = useRef<(e: PointerEvent) => void>(() => {})
  useLayoutEffect(() => {
    away.current = (e) => {
      const at = e.target as Element
      if (!at.closest?.('[data-stage]') || at.closest('[data-testid=c-pin]')) return
      if (draft && flow.text.trim()) return
      flow.pick(null)
    }
  })
  useEffect(() => {
    if (!open) return
    const f = (e: PointerEvent) => away.current(e)
    document.addEventListener('pointerdown', f, true)
    return () => document.removeEventListener('pointerdown', f, true)
  }, [open])

  const id = thread?.id
  useEffect(() => {
    if (reveal && id) find(`[data-testid=c-pin][data-id="${id}"]`)?.scrollIntoView({ block: window.innerWidth < NARROW ? 'start' : 'nearest', inline: 'nearest' })
  }, [reveal, id])

  return (
    <>
      {open && (
        <Beside
          key={draft ? 'draft' : active}
          anchor={draft ? '[data-testid=c-draft]' : `[data-testid=c-pin][data-id="${active}"]`}
          role="dialog"
          aria-label={JS(L, 'cTitle')}
          data-testid="c-pop"
          className="max-h-[calc(100dvh-24px)] w-[360px] overflow-y-auto overscroll-contain p-4 [scrollbar-width:thin] max-md:top-auto max-md:right-0 max-md:bottom-0 max-md:max-h-[62dvh] max-md:w-auto max-md:rounded-b-none"
        >
          {draft ? (
            <Composer L={L} cm={cm} focus text={flow.text} onText={flow.setText} scope={flow.scope} onScope={flow.setScope} placeholder={JS(L, 'cWrite')} onCancel={flow.clearDraft} onSend={flow.send} />
          ) : thread ? (
            <ThreadView L={L} cm={cm} t={thread} onClose={() => flow.pick(null)} link={linkOf(thread)} note={note?.(thread)} />
          ) : (
            <div className="flex items-start gap-2">
              <p role="alert" data-testid="c-gone" className="flex-1 text-sm">
                {JS(L, 'cGone')}
              </p>
              <Button variant="ghost" size="icon-sm" aria-label={JS(L, 'cBack')} onClick={() => flow.pick(null)}>
                <X />
              </Button>
            </div>
          )}
        </Beside>
      )}
      {peek && (
        <Beside key={`peek${peek.id}`} anchor={`[data-testid=c-pin][data-id="${peek.id}"]`} role="tooltip" data-testid="c-peek" className="pointer-events-none flex w-72 gap-2.5 p-3 max-md:hidden">
          <Avatar t={peek} />
          <div className="grid min-w-0 flex-1 gap-1">
            <b className="truncate text-sm leading-7 font-semibold">{peek.name}</b>
            <p className="line-clamp-3 text-sm break-words">{peek.body}</p>
            {peek.replies.length > 0 && <p className="text-xs text-muted-foreground">{JS(L, 'cReplies', peek.replies.length)}</p>}
          </div>
        </Beside>
      )}
      {flow.moveErr && (
        <p role="alert" data-comment-ui className="fixed bottom-6 left-1/2 z-50 w-max max-w-[calc(100%-2rem)] -translate-x-1/2 rounded-full bg-popover px-4 py-2 text-sm text-destructive shadow-lg ring-1 ring-foreground/10">
          {JS(L, 'cErrMove')}
        </p>
      )}
    </>
  )
}

export const PinHint = ({ L, className, style }: { L: UiLang; className?: string; style?: CSSProperties }) => (
  <p
    role="status"
    data-testid="c-hint"
    className={cn('pointer-events-none absolute left-1/2 w-max max-w-full -translate-x-1/2 rounded-full bg-primary px-4 py-2 text-center text-sm font-medium text-primary-foreground shadow-lg ring-2 ring-background', className)}
    style={style}
  >
    {JS(L, 'cPlace')}
  </p>
)

/** Danh sách bình luận của một màn: nút thêm, ẩn hiện ghim, sắp xếp và lọc, quyền nội bộ. */
export function CommentPanel({ L, flow, onPick }: { L: UiLang; flow: CommentFlow; onPick?: (t: Thread) => void }) {
  const { cm, threads, active, placing, doneN, seeDone, hidden } = flow
  const prefs = useListPrefs(cm)
  const rows = prefs.apply(flow.listed)
  return (
    <>
      <div className="flex items-center gap-1 px-6 pb-2 max-lg:px-4">
        <Button className="min-w-0 flex-1" variant={placing ? 'secondary' : 'default'} onClick={() => (placing ? flow.stop() : flow.start())} title={JS(L, 'cAdd')} data-testid="c-add">
          {!placing && <MessageSquarePlus data-icon="inline-start" />}
          {JS(L, placing ? 'cCancel' : 'cAddShort')}
        </Button>
        <Button variant={hidden ? 'secondary' : 'ghost'} size="icon" aria-pressed={hidden} aria-label={JS(L, hidden ? 'cShow' : 'cHide')} title={JS(L, hidden ? 'cShow' : 'cHide')} onClick={flow.toggleHidden} data-testid="c-hide">
          {hidden ? <EyeOff /> : <Eye />}
        </Button>
        <ListMenu L={L} cm={cm} prefs={prefs} threads={threads} />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-4 [scrollbar-width:thin] max-lg:px-1">
        <ul className="grid gap-1">
          {rows.map((t) => (
            <li key={t.id}>
              <ThreadRow
                L={L}
                cm={cm}
                t={t}
                on={t.id === active}
                testid="c-item"
                onHover={(on) => flow.setHover(on ? { id: t.id, from: 'list' } : null)}
                onPick={() => {
                  flow.pick(t.id)
                  onPick?.(t)
                }}
              />
            </li>
          ))}
        </ul>
        {!rows.length && <p className="px-3 py-6 text-center text-sm text-muted-foreground">{JS(L, threads.length && prefs.mine ? 'cNone' : 'cEmpty')}</p>}
        {(doneN > 0 || seeDone) && (
          <Button variant="ghost" size="sm" className="mt-1 w-full" aria-expanded={seeDone} onClick={() => flow.setSeeDone((v) => !v)} data-testid="c-see-done">
            {JS(L, 'cDone')} <span className="tabular-nums">{doneN}</span>
            <ChevronRight data-icon="inline-end" className={cn('transition-transform', seeDone && 'rotate-90')} />
          </Button>
        )}
      </div>
      <footer className="grid border-t px-5 py-3 max-lg:px-3">
        <InternalAccess L={L} cm={cm} />
      </footer>
    </>
  )
}
