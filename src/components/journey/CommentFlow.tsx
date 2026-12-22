'use client'

// Luồng ghim bình luận dùng chung cho màn chi tiết /journey (ảnh tĩnh) và trang case (điện thoại chạy thật, v3.20):
// trạng thái đang ghim, lớp ghim đặt trên màn, bảng bình luận của một màn.
import { useState, type CSSProperties, type ReactNode } from 'react'
import { ChevronRight, MessageSquarePlus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { UiLang } from '@/i18n/ui'
import type { Comments } from '@/lib/comments/client'
import { BASE_SPOT, type Scope, type Spot, type Thread } from '@/lib/comments/types'
import { cn } from '@/lib/utils'
import { Composer, InternalAccess, ThreadItem } from './CommentParts'
import { JS } from './strings'

type Draft = { x: number; y: number; spot: Spot }

export function useCommentFlow({ cm, screen, active, onActive, onOpen }: { cm: Comments; screen: string; active: string | null; onActive: (id: string | null) => void; onOpen: () => void }) {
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
  const pick = (t: string | null) => {
    setDraft(null)
    setPlacing(false)
    if (t) onOpen()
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
      setPlacing(true)
      onOpen()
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
  const { threads, active, placing, draft } = flow
  return (
    <div
      data-chrome
      data-testid="c-pins"
      onPointerDown={placing ? onPlace : undefined}
      className={cn('absolute', placing && 'ring-3 ring-primary', placing && onPlace ? 'pointer-events-auto cursor-crosshair touch-none' : 'pointer-events-none', className)}
      style={style}
    >
      {flow.listed.filter(show).map((t) => (
        <button
          key={t.id}
          type="button"
          data-testid="c-pin"
          data-id={t.id}
          aria-pressed={t.id === active}
          aria-label={`${JS(L, 'cTitle')} ${threads.indexOf(t) + 1}: ${t.name}`}
          onPointerDown={(e) => e.stopPropagation()}
          onDoubleClick={(e) => e.stopPropagation()}
          onClick={() => flow.pick(t.id === active ? null : t.id)}
          className={cn(
            // Đầu nhọn (góc trái dưới) nằm đúng điểm đã bấm, thân ghim không che điểm đó.
            'absolute grid size-7 origin-bottom-left -translate-y-full place-items-center rounded-full rounded-bl-none text-xs font-semibold tabular-nums shadow-md ring-2 ring-background outline-none after:absolute after:-inset-2 hover:z-[1] focus-visible:ring-ring',
            placing ? 'pointer-events-none' : 'pointer-events-auto cursor-pointer',
            t.resolvedBy ? 'bg-muted text-foreground' : t.scope === 'internal' ? 'bg-foreground text-background' : 'bg-primary text-primary-foreground',
            t.id === active && 'z-[2] ring-4',
          )}
          style={{ left: `${t.x * 100}%`, top: `${t.y * 100}%`, scale: String((t.id === active ? 1.25 : 1) / k) }}
        >
          {threads.indexOf(t) + 1}
        </button>
      ))}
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

/** Bảng bình luận của một màn: nút thêm hoặc ô viết, danh sách, quyền nội bộ. note: lời nhắc khi ghim không nằm trên màn đang hiện. */
export function CommentPanel({ L, flow, linkOf, note, onPick }: { L: UiLang; flow: CommentFlow; linkOf: (t: Thread) => string; note?: (t: Thread) => ReactNode; onPick?: (t: Thread) => void }) {
  const { cm, threads, active, placing, draft, doneN, seeDone } = flow
  return (
    <>
      <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-4 [scrollbar-width:thin] max-lg:px-4">
        {draft ? (
          <Composer L={L} cm={cm} text={flow.text} onText={flow.setText} scope={flow.scope} onScope={flow.setScope} placeholder={JS(L, 'cWrite')} onCancel={flow.clearDraft} onSend={flow.send} />
        ) : (
          <Button className="w-full" variant={placing ? 'secondary' : 'default'} onClick={() => (placing ? flow.stop() : flow.start())} title={JS(L, 'cAdd')} data-testid="c-add">
            {!placing && <MessageSquarePlus data-icon="inline-start" />}
            {JS(L, placing ? 'cCancel' : 'cAddShort')}
          </Button>
        )}
        {active && cm.ready && !threads.some((t) => t.id === active) && (
          <p role="alert" data-testid="c-gone" className="pt-4 text-sm text-muted-foreground">
            {JS(L, 'cGone')}
          </p>
        )}
        <ul className="-mx-3 grid gap-1 pt-3">
          {flow.listed.map((t) => (
            <li key={t.id} className={cn(t.id === active && 'px-3 py-1')}>
              <ThreadItem
                L={L}
                cm={cm}
                t={t}
                no={threads.indexOf(t) + 1}
                open={t.id === active}
                onOpen={() => {
                  flow.pick(t.id)
                  onPick?.(t)
                }}
                onClose={() => flow.pick(null)}
                link={linkOf(t)}
                note={note?.(t)}
              />
            </li>
          ))}
        </ul>
        {!threads.length && !draft && !active && <p className="py-6 text-center text-sm text-muted-foreground">{JS(L, 'cEmpty')}</p>}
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
