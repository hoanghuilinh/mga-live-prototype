'use client'

// Bình luận trên điện thoại chạy thật ở trang case (v3.20). Cùng dữ liệu với /journey: ghim ở trạng thái ban đầu hiện ở cả hai nơi.
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { MessageSquare, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { geometry } from '@/components/device/geometry'
import { CommentPanel, PinHint, PinLayer, PinPopup, useCommentFlow } from '@/components/journey/CommentFlow'
import { NewDot } from '@/components/journey/CommentParts'
import { JS } from '@/components/journey/strings'
import type { UiLang } from '@/i18n/ui'
import type { Comments } from '@/lib/comments/client'
import type { Spot, Thread } from '@/lib/comments/types'
import { commentHref, type Device, type ViewState } from '@/lib/url-state'
import { cn } from '@/lib/utils'

// Bảng đang mở thì chuyển case vẫn mở.
let keepOpen = false

type Args = { cm: Comments; id: string; view: ViewState; doc: boolean; run: string; active: string | null; onView: (p: Partial<ViewState>, comment: string) => void }

export function useCaseComments({ cm, id, view, doc, run, active, onView }: Args) {
  const on = cm.enabled && !doc
  const [openState, setOpenState] = useState(keepOpen)
  const setOpen = (v: boolean) => {
    keepOpen = v
    setOpenState(v)
  }
  const open = on && openState

  // Bước đang mở. base: bước cuối cùng trước khi người xem chạm vào máy (kể cả bước do kịch bản tự chạy), tức trạng thái ban đầu của case.
  const [at, setAt] = useState<{ run: string; scene: string; base: string; land: boolean } | null>(null)
  const touched = useRef('')
  const onScene = useCallback(
    (scene: string, land: boolean) => setAt((p) => ({ run, scene, land, base: touched.current === run && p?.run === run ? p.base : scene })),
    [run],
  )
  const land = !!at?.land
  const scene = at && at.scene !== at.base ? at.scene : null

  const setActive = (c: string | null) => window.history.replaceState(null, '', commentHref(id, view, c))
  const flow = useCommentFlow({ cm, screen: id, active, onActive: setActive })
  const close = () => {
    if (flow.placing) flow.stop()
    setOpen(false)
  }

  // C: ghim; Shift + C: ẩn hiện ghim; Esc: lùi một bước. Bỏ qua khi đang gõ chữ (trừ Esc).
  const keys = useRef<(e: KeyboardEvent) => void>(() => {})
  useLayoutEffect(() => {
    keys.current = (e) => {
      if (!on || e.isComposing) return
      if (e.key === 'Escape') return void (flow.escape() && e.preventDefault())
      if ((e.target as HTMLElement).closest?.('input, textarea, select, [contenteditable="true"]')) return
      if (e.key.toLowerCase() === 'c' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault()
        if (e.shiftKey) flow.toggleHidden()
        else flow.start()
      }
    }
  })
  useEffect(() => {
    const f = (e: KeyboardEvent) => keys.current(e)
    window.addEventListener('keydown', f)
    return () => window.removeEventListener('keydown', f)
  }, [])

  const notes = useMemo(() => {
    const m: Record<string, number> = {}
    for (const t of cm.threads) if (!t.resolvedBy) m[t.screen] = (m[t.screen] ?? 0) + 1
    return m
  }, [cm.threads])

  return {
    on,
    open,
    flow,
    notes,
    onScene,
    land,
    scene,
    close,
    /** Khung cạnh ghim đang mở (màn hẹp: tấm trượt che đáy trang). */
    popup: on && (!!flow.draft || !!active),
    onTouch: (e: React.SyntheticEvent) => {
      if ((e.target as HTMLElement).closest('[data-testid=device]')) touched.current = run
    },
    show: (t: Spot) => (t.or === 'land') === land && t.scene === scene,
    linkOf: (t: Thread) => (typeof window === 'undefined' ? '' : window.location.origin + commentHref(id, { ...view, dev: t.dev, or: t.or }, t.id)),
    /** Chọn trong danh sách một ghim đặt ở chiều máy khác: xoay máy theo. */
    onPick: (t: Thread) => {
      if (t.or !== (land ? 'land' : 'port')) onView({ or: t.or }, t.id)
    },
    button: (lang: UiLang) =>
      on && (
        <Button variant="outline" size="sm" aria-expanded={open} onClick={() => (open ? close() : setOpen(true))} data-testid="case-comments-btn" className={cn(!flow.openN && 'max-md:w-8 max-md:px-0')}>
          <MessageSquare data-icon="inline-start" />
          <span className="max-md:sr-only">{JS(lang, 'cTitle')}</span>
          {flow.openN > 0 && <span className="tabular-nums">{flow.openN}</span>}
          {flow.threads.some((t) => !t.resolvedBy && cm.unread(t)) && <NewDot L={lang} k="cHasNew" />}
        </Button>
      ),
  }
}
type CaseCommentsState = ReturnType<typeof useCaseComments>

/** Lớp ghim nằm trên màn của máy (trong khung đang thu nhỏ bằng zoom). */
export function CasePins({ cc, dev, zoom, lang }: { cc: CaseCommentsState; dev: Device; zoom: number; lang: UiLang }) {
  if (!cc.on) return null
  const g = geometry(dev, cc.land ? 'land' : 'port')
  const box = { left: g.x * g.s, top: g.y * g.s, width: g.w * g.s, height: g.h * g.s }
  return (
    <>
      <PinLayer
        L={lang}
        flow={cc.flow}
        show={cc.show}
        k={zoom}
        className="z-20"
        style={{ ...box, borderRadius: g.r * g.s }}
        onPlace={(e) => {
          // Giữ tiêu điểm cho ô viết vừa mở.
          if (cc.flow.place(e, e.currentTarget.getBoundingClientRect(), { dev, or: cc.land ? 'land' : 'port', scene: cc.scene })) e.preventDefault()
        }}
      />
      {cc.flow.placing && <PinHint L={lang} className="z-[21]" style={{ top: box.top + 12, zoom: 1 / zoom }} />}
    </>
  )
}

/** Khung cạnh ghim và danh sách bên phải; dưới 1024 danh sách là tấm trượt từ đáy, tự nhường chỗ khi đang ghim hoặc đọc một bình luận. */
export function CaseComments({ cc, lang }: { cc: CaseCommentsState; lang: UiLang }) {
  if (!cc.on) return null
  return (
    <>
      <PinPopup
        L={lang}
        flow={cc.flow}
        linkOf={cc.linkOf}
        reveal
        note={(t) =>
          !!t.scene &&
          !cc.show(t) && (
            <p className="text-xs text-muted-foreground" data-testid="c-off">
              {JS(lang, 'cOffLive')}
            </p>
          )
        }
      />
      {cc.open && (
        <aside
          data-testid="case-comments"
          data-comment-list
          aria-label={JS(lang, 'cTitle')}
          className={cn(
            'flex min-h-0 w-[360px] flex-none flex-col border-l bg-background max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:z-30 max-lg:max-h-[62dvh] max-lg:w-auto max-lg:rounded-t-3xl max-lg:border-t max-lg:border-l-0 max-lg:shadow-xl',
            (cc.flow.placing || cc.popup) && 'max-lg:hidden',
          )}
        >
          <header className="flex items-center gap-2 px-6 pt-5 pb-3 max-lg:px-4 max-lg:pt-3 max-lg:pb-1">
            <h2 className="mr-auto text-base font-semibold">{JS(lang, 'cTitle')}</h2>
            <Button variant="ghost" size="icon" aria-label={JS(lang, 'close')} onClick={cc.close} data-testid="case-comments-x">
              <X />
            </Button>
          </header>
          <CommentPanel L={lang} flow={cc.flow} onPick={cc.onPick} />
        </aside>
      )}
    </>
  )
}
