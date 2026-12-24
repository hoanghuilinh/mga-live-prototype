'use client'

// Màn chi tiết của Toàn cảnh luồng, theo trình xem của ui-journey-review (MIT): phủ cả cửa sổ, bên trái là danh sách
// mọi màn (màn trên trục, ngay sau là các màn trong nhánh), giữa là ảnh màn lớn bay ra từ thẻ trên canvas (FLIP) và
// bay về khi đóng, bấm đúp để phóng 2 lần rồi kéo để xem, vuốt xuống để đóng. Bên phải: mô tả case, "Chạy thử" đổi
// ảnh thành máy chạy thật (iframe /embed), "Mở trong prototype".
// v3.18 (Linh góp ý nền mờ, tương phản kém): ba cột nền đặc; hai cột bên trắng, vùng ảnh ở giữa xám để màn trắng lẫn màn
// tối đều tách khỏi nền. Không phủ mờ lên sơ đồ. Chữ trên nền xám dùng màu chữ chính.
import Link from 'next/link'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, ExternalLink, Hand, MessageSquare, X } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button, buttonVariants } from '@/components/ui/button'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { getCase, isPhase2Only, memberNames } from '@/cases/registry'
import { CURRENT } from '@/data/journey-current'
import { refText, ui, type UiLang } from '@/i18n/ui'
import { caseHref, commentHref, DEFAULT_VIEW, type Lang } from '@/lib/url-state'
import type { Comments } from '@/lib/comments/client'
import { onBase } from '@/lib/comments/types'
import { cn } from '@/lib/utils'
import { CommentPanel, PinHint, PinLayer, PinPopup, useCommentFlow } from './CommentFlow'
import { NewDot } from './CommentParts'
import { JS } from './strings'

export type SeqItem = { id: string; depth: 0 | 1; group: string; meta?: string; error?: boolean }
export type DetailChip = { id: string; title: string; first: string; count: number; error?: boolean }

/** Màn của app hiện tại chỉ có ảnh và mô tả; các màn khác là case chạy được. */
export const screenOf = (id: string): { title: { vi: string; ja: string } } | undefined => CURRENT[id] ?? getCase(id)
/** Ảnh màn: app hiện tại dùng một bộ ảnh cho cả hai ngôn ngữ. */
export const shotOf = (id: string, lang: Lang) => (CURRENT[id] ? `/journey/current/${id}.jpg` : `/journey/${lang}/${id}.webp`)

type Props = {
  id: string
  lang: Lang
  where: string
  seq: SeqItem[]
  chips: DetailChip[]
  /** Khung ảnh của thẻ trên canvas (để bay ra, bay về). Gọi lúc đóng thì canvas đã đưa thẻ vào khung nhìn. */
  cardRect: (id: string, closing: boolean) => DOMRect | null
  /** Bình luận; đang mở bình luận nào thì link có ?comment=<id>. */
  cm: Comments
  active: string | null
  onActive: (id: string | null) => void
  onGo: (id: string) => void
  onClose: () => void
}

const EASE_OUT = 'cubic-bezier(.2,0,0,1)'
const EASE_IN = 'cubic-bezier(.4,0,1,1)'
const reduced = () => typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

/** Biến đổi (gốc ở góc trái trên) đưa khung `to` về trùng khung `from`. */
const flip = (from: DOMRect, to: DOMRect) => `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})`

export function JourneyDetail({ id, lang, where, seq, chips, cardRect, cm, active, onActive, onGo, onClose }: Props) {
  const L: UiLang = lang === 'ja' ? 'ja' : 'vi'
  const ja = L === 'ja'
  const shotOnly = CURRENT[id]
  const cs = getCase(id)
  const c = shotOnly ?? cs
  const phase = isPhase2Only(id) ? 2 : 1
  const name = (x: { vi: string; ja: string }) => memberNames(ja ? x.ja : x.vi, ja)
  const sum = c?.summary ? (ja ? c.summary.ja : (c.summary.vi ?? cs?.summary?.en)) : null
  const idx = seq.findIndex((s) => s.id === id)
  const prev = idx > 0 ? seq[idx - 1].id : undefined
  const next = idx >= 0 && idx < seq.length - 1 ? seq[idx + 1].id : undefined

  const [live, setLive] = useState(false)
  const [z, setZ] = useState({ s: 1, x: 0, y: 0 })
  const [zoomFor, setZoomFor] = useState(id)

  // --- Bình luận ---------------------------------------------------------------------------------------------
  const [tab, setTab] = useState<'info' | 'comments'>(active ? 'comments' : 'info')
  const flow = useCommentFlow({ cm, screen: id, active, onActive, onOpen: () => setLive(false) })
  const { openN, placing, draft } = flow
  const fresh = flow.threads.some(cm.unread)
  const showComments = cm.enabled && tab === 'comments'
  const linkOf = (t: string) => {
    const q = new URLSearchParams({ ...(lang === 'en' && { lang }), detail: id, comment: t })
    return typeof window === 'undefined' ? '' : `${window.location.origin}/journey?${q}`
  }
  if (zoomFor !== id) {
    // Đổi màn: bỏ phóng to.
    setZoomFor(id)
    setZ({ s: 1, x: 0, y: 0 })
  }
  const root = useRef<HTMLDivElement>(null)
  const veil = useRef<HTMLDivElement>(null)
  const img = useRef<HTMLImageElement>(null)
  const dialog = useRef<HTMLDivElement>(null)
  /** Tiêu điểm đặt ở hộp thoại: ← → Esc chạy ngay mà nút X không hiện viền chọn khi vừa mở. */
  const focusDialog = () => dialog.current?.focus({ preventScroll: true })
  const outline = useRef<HTMLOListElement>(null)
  const closing = useRef(false)

  // Mở: ảnh bay ra từ thẻ trên canvas, nền mờ dần lên.
  useLayoutEffect(() => {
    focusDialog()
    if (reduced()) return
    veil.current?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: EASE_OUT })
    root.current?.querySelectorAll('[data-chrome]').forEach((el) => el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay: 80, easing: EASE_OUT, fill: 'backwards' }))
    const from = cardRect(id, false)
    const el = img.current
    if (!from || !el) return
    const to = el.getBoundingClientRect()
    if (!to.width) return
    el.animate([{ transformOrigin: '0 0', transform: flip(from, to), borderRadius: '28px' }, { transformOrigin: '0 0', transform: 'none' }], { duration: 360, easing: EASE_OUT })
    // Chỉ chạy lúc mở.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const requestClose = () => {
    if (closing.current) return
    closing.current = true
    const el = live && !shotOnly ? null : img.current
    const to = cardRect(id, true)
    if (reduced() || !el) return onClose()
    const now = el.getBoundingClientRect()
    const anims: Animation[] = [veil.current!.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, easing: EASE_IN, fill: 'forwards' })]
    root.current?.querySelectorAll('[data-chrome]').forEach((x) => anims.push(x.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, easing: EASE_IN, fill: 'forwards' })))
    if (to && now.width) {
      anims.push(el.animate([{ transformOrigin: '0 0', transform: 'none' }, { transformOrigin: '0 0', transform: flip(to, now), borderRadius: '28px' }], { duration: 240, easing: EASE_OUT, fill: 'forwards' }))
    } else anims.push(el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, easing: EASE_IN, fill: 'forwards' }))
    Promise.all(anims.map((a) => a.finished)).then(onClose, onClose)
  }
  const closeRefFn = useRef(requestClose)
  const keyRef = useRef(flow)
  const escRef = useRef<() => boolean>(() => false)
  useLayoutEffect(() => {
    closeRefFn.current = requestClose
    keyRef.current = flow
    escRef.current = () => {
      if (!flow.escape()) return false
      focusDialog()
      return true
    }
  })

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (document.querySelector('[data-testid=j-pal]') || e.isComposing) return
      const typing = !!(e.target as HTMLElement).closest?.('input, textarea')
      if (e.key === 'Escape') {
        e.preventDefault()
        // Đang ghim, đang viết hoặc đang mở một bình luận: Esc thoát việc đó trước, lần sau mới đóng màn.
        if (escRef.current()) return
        closeRefFn.current()
      } else if (typing) return
      else if (e.key.toLowerCase() === 'c' && !e.ctrlKey && !e.metaKey && !e.altKey && cm.enabled) {
        e.preventDefault()
        if (e.shiftKey) keyRef.current.toggleHidden()
        else keyRef.current.start()
      } else if ((e.key === 'ArrowLeft' || e.key === 'ArrowUp') && prev) {
        e.preventDefault()
        onGo(prev)
      } else if ((e.key === 'ArrowRight' || e.key === 'ArrowDown') && next) {
        e.preventDefault()
        onGo(next)
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [prev, next, onGo, cm.enabled])

  // Danh sách bên trái: màn đang xem luôn trong khung nhìn, gần giữa (danh sách bắt đầu từ trên cùng).
  useEffect(() => {
    const el = outline.current?.querySelector<HTMLElement>('[aria-current=true]')
    const box = outline.current?.parentElement
    if (!el || !box) return
    box.scrollTo({ top: el.offsetTop - box.clientHeight / 2 + el.offsetHeight / 2, behavior: reduced() ? 'auto' : 'smooth' })
  }, [id])

  // Ảnh: bấm đúp phóng 2 lần quanh điểm bấm; kéo để xem khi đang phóng; vuốt xuống để đóng khi không phóng.
  const drag = useRef<{ x: number; y: number; z: typeof z; down: boolean; dy: number } | null>(null)
  const onImgDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    if (placing) {
      // Giữ tiêu điểm cho ô viết vừa mở.
      if (flow.place(e, img.current!.getBoundingClientRect())) e.preventDefault()
      return
    }
    drag.current = { x: e.clientX, y: e.clientY, z, down: true, dy: 0 }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const onImgMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d?.down) return
    const dx = e.clientX - d.x
    const dy = e.clientY - d.y
    if (d.z.s > 1) setZ({ s: d.z.s, x: d.z.x + dx, y: d.z.y + dy })
    else if (img.current) {
      d.dy = Math.max(0, dy)
      img.current.style.transform = d.dy ? `translateY(${d.dy}px) scale(${1 - Math.min(0.15, d.dy / 2000)})` : ''
      if (veil.current) veil.current.style.opacity = String(1 - Math.min(0.6, d.dy / 400))
    }
  }
  const onImgUp = () => {
    const d = drag.current
    drag.current = null
    if (!d || d.z.s > 1 || !img.current) return
    if (d.dy > 120) return requestClose()
    if (d.dy > 0) {
      img.current.animate([{ transform: img.current.style.transform }, { transform: 'none' }], { duration: 240, easing: EASE_OUT })
      img.current.style.transform = ''
      if (veil.current) veil.current.style.opacity = ''
    }
  }
  const onImgDbl = (e: React.MouseEvent<HTMLDivElement>) => {
    if (placing || draft) return
    if (z.s > 1) return setZ({ s: 1, x: 0, y: 0 })
    const r = e.currentTarget.getBoundingClientRect()
    setZ({ s: 2, x: r.left + r.width / 2 - e.clientX, y: r.top + r.height / 2 - e.clientY })
  }

  // Lớp ghim trùng khít khung ảnh (đo khung bố cục, không tính phóng to), dịch và phóng cùng ảnh.
  const [box, setBox] = useState<{ left: number; top: number; width: number; height: number } | null>(null)
  useLayoutEffect(() => {
    const el = img.current
    if (!el || !cm.enabled) return
    const fit = () => setBox({ left: el.offsetLeft, top: el.offsetTop, width: el.offsetWidth, height: el.offsetHeight })
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    if (el.parentElement) ro.observe(el.parentElement)
    return () => ro.disconnect()
  }, [id, lang, live, cm.enabled])

  if (!c) return null
  const q = `?lang=${lang}${phase === 2 ? '&phase=2' : ''}`
  const groups: string[] = []
  /** Nút Trước / Sau ghi mã và tên màn sẽ tới. */
  const step = (dir: 'prev' | 'next', to?: string) => {
    const t = to ? name(screenOf(to)!.title) : ''
    return (
      <Button
        variant="outline"
        disabled={!to}
        onClick={() => to && onGo(to)}
        aria-label={to ? `${JS(L, dir)}: ${to.toUpperCase()} ${t}` : JS(L, dir)}
        title={t || undefined}
        data-testid={`jd-${dir}`}
        className={cn('w-0 max-w-[260px] min-w-0 flex-1 bg-background', dir === 'prev' ? 'justify-start' : 'justify-end')}
      >
        {dir === 'prev' && <ChevronLeft data-icon="inline-start" />}
        {to ? (
          <>
            <b className="flex-none text-xs font-semibold text-muted-foreground tabular-nums">{to.toUpperCase()}</b>
            <span className="truncate">{t}</span>
          </>
        ) : (
          JS(L, dir)
        )}
        {dir === 'next' && <ChevronRight data-icon="inline-end" />}
      </Button>
    )
  }
  return (
    <div ref={root} className="fixed inset-0 z-50" data-testid="jd" data-noscroll>
      <PinPopup
        L={L}
        flow={flow}
        linkOf={(t) => linkOf(t.id)}
        note={(t) =>
          !onBase(t) && (
            <p className="text-xs text-muted-foreground" data-testid="c-off">
              {JS(L, 'cOff')}{' '}
              <Link href={commentHref(id, { ...DEFAULT_VIEW, lang, phase, dev: t.dev, or: t.or }, t.id)} className="font-medium text-primary underline-offset-4 hover:underline">
                {JS(L, 'openCase')}
              </Link>
            </p>
          )
        }
      />
      <div ref={veil} aria-hidden className="absolute inset-0 bg-[color-mix(in_oklab,var(--muted)_95%,var(--foreground))]" />
      <div
        ref={dialog}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="jd-title"
        className="relative grid h-full outline-none grid-rows-[auto_minmax(0,1fr)_auto_auto] lg:grid-cols-[288px_minmax(0,1fr)_360px] lg:grid-rows-[minmax(0,1fr)_auto]"
      >
        {/* Danh sách mọi màn */}
        <nav data-chrome aria-label={JS(L, 'outline')} className="relative row-span-2 hidden min-h-0 overflow-y-auto border-r bg-background pb-4 [scrollbar-width:thin] lg:block">
          <ol ref={outline} className="grid grid-cols-[minmax(0,1fr)] gap-0.5 px-3">
            {seq.map((s) => {
              const head = !groups.includes(s.group)
              if (head) groups.push(s.group)
              const on = s.id === id
              return (
                <li key={s.id} className="contents">
                  {head && <p className="sticky top-0 z-[1] -mx-3 bg-background px-5 pt-4 pb-2 text-xs font-semibold text-muted-foreground">{s.group}</p>}
                  <button
                    type="button"
                    aria-current={on}
                    data-testid="jd-outline"
                    onClick={() => onGo(s.id)}
                    className={cn(
                      'flex min-h-9 w-full min-w-0 items-baseline gap-2 rounded-xl px-2 py-2 text-left text-sm leading-5 text-foreground transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50',
                      s.depth === 1 && 'pl-6 text-[13px]',
                      on && 'bg-primary/10 font-semibold hover:bg-primary/10',
                    )}
                  >
                    <b className={cn('w-8 flex-none text-[11px] tabular-nums', s.error ? (on ? 'text-[color-mix(in_oklab,var(--destructive)_80%,var(--foreground))]' : 'text-destructive') : on ? 'text-foreground' : 'text-muted-foreground')}>{s.id.toUpperCase()}</b>
                    <span className="line-clamp-2 min-w-0 flex-1">{name(screenOf(s.id)!.title)}</span>
                  </button>
                </li>
              )
            })}
          </ol>
        </nav>

        {/* Tiêu đề trên màn hẹp */}
        <header data-chrome className="flex items-start gap-2 border-b bg-background px-4 py-3 lg:hidden">
          <div className="grid min-w-0 flex-1 gap-0.5">
            <p className="truncate text-xs text-muted-foreground">{where}</p>
            <p className="flex items-baseline gap-2 text-base font-semibold">
              <Badge variant="outline" className="tabular-nums">
                {id.toUpperCase()}
              </Badge>
              <span className="min-w-0 truncate">{name(c.title)}</span>
            </p>
          </div>
          <Button variant="ghost" size="icon" aria-label={JS(L, 'close')} onClick={requestClose} data-testid="jd-close-m">
            <X />
          </Button>
        </header>

        {/* Ảnh màn hoặc máy chạy thật */}
        <div data-stage className={cn('relative z-[2] min-h-0', z.s > 1 && 'overflow-hidden')}>
          {live && !shotOnly ? (
            <iframe
              key={id + q}
              title={JS(L, 'liveT')}
              src={`/embed/${id}${q}`}
              data-testid="jd-frame"
              // Máy trong iframe có thể tự lấy focus khi tải xong: trả focus về hộp thoại để ← → và Esc vẫn chạy.
              onLoad={() => {
                const back = () => document.activeElement?.tagName === 'IFRAME' && focusDialog()
                back()
                window.setTimeout(back, 300)
              }}
              className="absolute top-1/2 left-1/2 aspect-[500/960] h-[calc(100%-2rem)] max-h-[960px] max-w-[calc(100%-2rem)] -translate-1/2 border-0 bg-transparent lg:h-[calc(100%-4rem)]"
            />
          ) : (
            <div
              className={cn('absolute inset-3 flex touch-none items-center justify-center select-none lg:inset-8', placing ? 'cursor-crosshair' : z.s > 1 ? 'cursor-grab active:cursor-grabbing' : 'cursor-zoom-in')}
              onPointerDown={onImgDown}
              onPointerMove={onImgMove}
              onPointerUp={onImgUp}
              onPointerCancel={onImgUp}
              onDoubleClick={onImgDbl}
              title={placing ? undefined : JS(L, 'zoomHint')}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                ref={img}
                key={id + lang}
                src={shotOf(id, lang)}
                alt={name(c.title)}
                width={393}
                height={852}
                draggable={false}
                data-testid="jd-img"
                className="block h-auto max-h-full w-auto max-w-full bg-muted object-contain shadow-xl ring-1 ring-foreground/15 transition-[scale,translate] duration-300 ease-[cubic-bezier(.2,0,0,1)]"
                style={{ translate: `${z.x}px ${z.y}px`, scale: String(z.s) }}
              />
              {cm.enabled && box && (
                <PinLayer L={L} flow={flow} show={onBase} k={z.s} className="transition-[scale,translate] duration-300 ease-[cubic-bezier(.2,0,0,1)]" style={{ ...box, translate: `${z.x}px ${z.y}px`, scale: String(z.s) }} />
              )}
              {placing && <PinHint L={L} className="top-2 z-[3]" />}
            </div>
          )}
        </div>

        {/* Mô tả */}
        <aside data-chrome className="row-span-1 flex min-h-0 flex-col bg-background max-lg:border-t lg:row-span-2 lg:border-l">
          <header className="flex items-start gap-2 px-6 pt-5 pb-3 max-lg:hidden">
            <div className="grid min-w-0 flex-1 gap-1">
              <p className="text-sm text-muted-foreground">{where}</p>
              <h2 id="jd-title" className="flex items-baseline gap-2 text-xl font-semibold tracking-tight">
                <Badge variant="outline" className="translate-y-[-2px] tabular-nums">
                  {id.toUpperCase()}
                </Badge>
                <span>{name(c.title)}</span>
              </h2>
            </div>
            <Button variant="ghost" size="icon" aria-label={JS(L, 'close')} onClick={requestClose} data-testid="jd-close">
              <X />
            </Button>
          </header>
          <div className="flex items-center gap-2 px-6 pb-5 max-lg:flex-wrap max-lg:px-4 max-lg:py-3 lg:flex-col lg:items-stretch">
            {!shotOnly && (
              <>
                <ToggleGroup variant="outline" size="sm" className="lg:w-full" spacing={0} aria-label={JS(L, 'liveT')} value={[live ? 'live' : 'shot']} onValueChange={(v: string[]) => v[0] && setLive(v[0] === 'live')}>
                  <ToggleGroupItem value="shot" className="lg:flex-1" data-testid="jd-shot">
                    {JS(L, 'shot')}
                  </ToggleGroupItem>
                  <ToggleGroupItem value="live" className="lg:flex-1" data-testid="jd-live">
                    <Hand data-icon="inline-start" />
                    {JS(L, 'live')}
                  </ToggleGroupItem>
                </ToggleGroup>
                <Link href={caseHref(id, { ...DEFAULT_VIEW, lang, phase })} className={cn(buttonVariants({ size: 'sm', variant: 'outline' }))} data-testid="jd-open">
                  {JS(L, 'openCase')}
                  <ExternalLink data-icon="inline-end" />
                </Link>
              </>
            )}
            {cm.enabled && (
              <Button variant="outline" size="sm" className="lg:hidden" onClick={() => setTab('comments')} data-testid="jd-comments-m">
                <MessageSquare data-icon="inline-start" />
                {JS(L, 'cTitle')}
                {openN > 0 && <span className="tabular-nums">{openN}</span>}
{fresh && <NewDot L={L} k="cHasNew" />}
              </Button>
            )}
          </div>
          {cm.enabled && (
            <div className="px-6 pb-4 max-lg:hidden">
              <ToggleGroup variant="outline" size="sm" spacing={0} className="w-full" aria-label={`${JS(L, 'cInfo')} / ${JS(L, 'cTitle')}`} value={[tab]} onValueChange={(v: string[]) => v[0] && setTab(v[0] as typeof tab)}>
                <ToggleGroupItem value="info" className="flex-1" data-testid="jd-tab-info">
                  {JS(L, 'cInfo')}
                </ToggleGroupItem>
                <ToggleGroupItem value="comments" className="flex-1" data-testid="jd-tab-comments">
                  <MessageSquare data-icon="inline-start" />
                  {JS(L, 'cTitle')}
                  {openN > 0 && <span className="tabular-nums">{openN}</span>}
{fresh && <NewDot L={L} k="cHasNew" />}
                </ToggleGroupItem>
              </ToggleGroup>
            </div>
          )}
          {showComments && (
            <section
              data-testid="jd-comments"
              data-comment-list
              aria-label={JS(L, 'cTitle')}
              className={cn(
                'flex min-h-0 flex-1 flex-col bg-background max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:z-[5] max-lg:max-h-[62dvh] max-lg:rounded-t-3xl max-lg:border-t max-lg:shadow-xl',
                (placing || draft || active) && 'max-lg:hidden', // màn hẹp: nhường chỗ cho ảnh và khung cạnh ghim
              )}
            >
              <header className="flex items-center gap-2 px-4 pt-3 pb-1 lg:hidden">
                <h3 className="mr-auto text-base font-semibold">{JS(L, 'cTitle')}</h3>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={JS(L, 'close')}
                  data-testid="jd-comments-x"
                  onClick={() => setTab('info')}
                >
                  <X />
                </Button>
              </header>
              <CommentPanel L={L} flow={flow} />
            </section>
          )}
          <div className={cn('min-h-0 flex-1 overflow-y-auto px-6 pb-6 max-lg:hidden', showComments && 'hidden')}>
            {sum && c.summary && (
              <dl className="mb-4 grid grid-cols-[max-content_1fr] gap-x-4 gap-y-1.5 text-sm">
                {sum.map((x, i) => (
                  <div key={i} className="contents">
                    <dt className="font-medium text-muted-foreground">{shotOnly && i === 2 ? JS(L, 'nowShows') : ui(L, `sumL${i}` as 'sumL0')}</dt>
                    <dd>{memberNames(x, ja)}</dd>
                  </div>
                ))}
                <dt className="font-medium text-muted-foreground">{shotOnly ? JS(L, 'nowFrom') : ui(L, 'sumL3')}</dt>
                <dd>{refText(c.summary.sp, L)}</dd>
              </dl>
            )}
            {cs?.try && (
              <Alert role="note">
                <Hand />
                <AlertTitle>{ui(L, 'tryL')}</AlertTitle>
                <AlertDescription>{name(cs.try)}</AlertDescription>
              </Alert>
            )}
            {chips.length > 0 && (
              <section aria-label={JS(L, 'branches')} className="mt-6">
                <h3 className="mb-1 text-sm font-medium text-muted-foreground">{JS(L, 'branches')}</h3>
                <ul className="-mx-2">
                  {chips.map((b) => (
                    <li key={b.id}>
                      <button
                        type="button"
                        data-testid="jd-branch"
                        onClick={() => onGo(b.first)}
                        className="flex min-h-10 w-full items-center gap-2 rounded-xl px-2 text-left text-sm outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
                      >
                        <span className={cn('min-w-0 flex-1', b.error && 'text-destructive')}>{b.title}</span>
                        <span className="text-xs text-muted-foreground tabular-nums">{JS(L, 'screens', b.count)}</span>
                        <ChevronRight className="size-4 flex-none text-muted-foreground" />
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </aside>

        {/* Trước / sau, nhánh của màn đang xem */}
        <footer data-chrome className="relative z-[2] grid justify-items-center gap-2 px-4 pt-1 pb-4 max-lg:pt-3 max-lg:row-start-3 lg:col-start-2 lg:pb-6">
          {chips.length > 0 && (
            <div role="group" aria-label={JS(L, 'branches')} className="flex w-full gap-1.5 overflow-x-auto [scrollbar-width:none] lg:hidden">
              {chips.map((b) => (
                <Button key={b.id} variant="outline" size="xs" data-testid="jd-branch-m" onClick={() => onGo(b.first)} className={cn('flex-none bg-background', b.error && 'text-destructive')}>
                  {b.title}
                  <ChevronRight data-icon="inline-end" />
                </Button>
              ))}
            </div>
          )}
          <div className="flex w-full items-center justify-center gap-2">
            {step('prev', prev)}
            <span className="min-w-14 flex-none text-center text-xs font-medium tabular-nums">
              {idx + 1} / {seq.length}
            </span>
            {step('next', next)}
          </div>
        </footer>
      </div>
    </div>
  )
}
