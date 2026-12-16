'use client'

// Màn chi tiết của Toàn cảnh luồng, theo trình xem của ui-journey-review (MIT): phủ cả cửa sổ, bên trái là danh sách
// mọi màn (màn trên trục, ngay sau là các màn trong nhánh), giữa là ảnh màn lớn bay ra từ thẻ trên canvas (FLIP) và
// bay về khi đóng, bấm đúp để phóng 2 lần rồi kéo để xem, vuốt xuống để đóng. Bên phải: mô tả case, "Chạy thử" đổi
// ảnh thành máy chạy thật (iframe /embed), "Mở trong prototype".
import Link from 'next/link'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, ExternalLink, Hand, X } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button, buttonVariants } from '@/components/ui/button'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { getCase, isPhase2Only, memberNames } from '@/cases/registry'
import { refText, ui, type UiLang } from '@/i18n/ui'
import { caseHref, DEFAULT_VIEW, type Lang } from '@/lib/url-state'
import { cn } from '@/lib/utils'
import { JS } from './strings'

export type SeqItem = { id: string; depth: 0 | 1; group: string; meta?: string; error?: boolean }
export type DetailChip = { id: string; title: string; first: string; error?: boolean }

type Props = {
  id: string
  lang: Lang
  where: string
  seq: SeqItem[]
  chips: DetailChip[]
  /** Khung ảnh của thẻ trên canvas (để bay ra, bay về). Gọi lúc đóng thì canvas đã đưa thẻ vào khung nhìn. */
  cardRect: (id: string, closing: boolean) => DOMRect | null
  onGo: (id: string) => void
  onClose: () => void
}

const EASE_OUT = 'cubic-bezier(.2,0,0,1)'
const EASE_IN = 'cubic-bezier(.4,0,1,1)'
const reduced = () => typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

/** Biến đổi (gốc ở góc trái trên) đưa khung `to` về trùng khung `from`. */
const flip = (from: DOMRect, to: DOMRect) => `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})`

export function JourneyDetail({ id, lang, where, seq, chips, cardRect, onGo, onClose }: Props) {
  const L: UiLang = lang === 'ja' ? 'ja' : 'vi'
  const ja = L === 'ja'
  const c = getCase(id)
  const phase = isPhase2Only(id) ? 2 : 1
  const name = (x: { vi: string; ja: string }) => memberNames(ja ? x.ja : x.vi, ja)
  const sum = c?.summary ? (ja ? c.summary.ja : (c.summary.vi ?? c.summary.en)) : null
  const idx = seq.findIndex((s) => s.id === id)
  const prev = idx > 0 ? seq[idx - 1].id : undefined
  const next = idx >= 0 && idx < seq.length - 1 ? seq[idx + 1].id : undefined

  const [live, setLive] = useState(false)
  const [z, setZ] = useState({ s: 1, x: 0, y: 0 })
  const [zoomFor, setZoomFor] = useState(id)
  if (zoomFor !== id) {
    // Đổi màn: bỏ phóng to.
    setZoomFor(id)
    setZ({ s: 1, x: 0, y: 0 })
  }
  const root = useRef<HTMLDivElement>(null)
  const veil = useRef<HTMLDivElement>(null)
  const img = useRef<HTMLImageElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const closeRefM = useRef<HTMLButtonElement>(null)
  const focusClose = () => {
    const b = closeRef.current?.offsetParent ? closeRef.current : closeRefM.current
    b?.focus({ preventScroll: true })
  }
  const outline = useRef<HTMLOListElement>(null)
  const closing = useRef(false)

  // Mở: ảnh bay ra từ thẻ trên canvas, nền mờ dần lên.
  useLayoutEffect(() => {
    focusClose()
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
    const el = live ? null : img.current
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
  useLayoutEffect(() => {
    closeRefFn.current = requestClose
  })

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (document.querySelector('[data-testid=j-pal]')) return
      if (e.key === 'Escape') {
        e.preventDefault()
        closeRefFn.current()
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
  }, [prev, next, onGo])

  // Danh sách bên trái: màn đang xem luôn ở giữa.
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
    if (z.s > 1) return setZ({ s: 1, x: 0, y: 0 })
    const r = e.currentTarget.getBoundingClientRect()
    setZ({ s: 2, x: r.left + r.width / 2 - e.clientX, y: r.top + r.height / 2 - e.clientY })
  }

  if (!c) return null
  const q = `?lang=${lang}${phase === 2 ? '&phase=2' : ''}`
  const groups: string[] = []
  return (
    <div ref={root} className="fixed inset-0 z-50" data-testid="jd" data-noscroll>
      <div ref={veil} aria-hidden className="absolute inset-0 bg-background/90 backdrop-blur-md" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="jd-title"
        className="relative grid h-full grid-rows-[auto_minmax(0,1fr)_auto_auto] lg:grid-cols-[248px_minmax(0,1fr)_360px] lg:grid-rows-[minmax(0,1fr)_auto]"
      >
        {/* Danh sách mọi màn */}
        <nav data-chrome aria-label={JS(L, 'outline')} className="row-span-2 hidden min-h-0 overflow-y-auto py-[40vh] [mask-image:linear-gradient(transparent,black_22%,black_78%,transparent)] lg:block">
          <ol ref={outline} className="grid grid-cols-[minmax(0,1fr)] gap-0.5 px-4">
            {seq.map((s) => {
              const head = !groups.includes(s.group)
              if (head) groups.push(s.group)
              const on = s.id === id
              return (
                <li key={s.id} className="contents">
                  {head && <p className="px-2 pt-4 pb-1 text-xs font-medium text-muted-foreground">{s.group}</p>}
                  <button
                    type="button"
                    aria-current={on}
                    data-testid="jd-outline"
                    onClick={() => onGo(s.id)}
                    className={cn(
                      'flex min-h-9 w-full min-w-0 items-baseline gap-2 rounded-xl px-2 py-1.5 text-left text-sm transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50',
                      s.depth === 1 && 'pl-6 text-[13px]',
                      on ? 'bg-muted font-medium text-foreground' : 'text-muted-foreground',
                    )}
                  >
                    <b className={cn('w-8 flex-none text-[11px] tabular-nums', s.error && 'text-destructive')}>{s.id.toUpperCase()}</b>
                    <span className="min-w-0 flex-1 truncate">{name(getCase(s.id)!.title)}</span>
                  </button>
                </li>
              )
            })}
          </ol>
        </nav>

        {/* Tiêu đề trên màn hẹp */}
        <header data-chrome className="flex items-start gap-2 px-4 pt-3 lg:hidden">
          <div className="grid min-w-0 flex-1 gap-0.5">
            <p className="truncate text-xs text-muted-foreground">{where}</p>
            <p className="flex items-baseline gap-2 text-base font-semibold">
              <Badge variant="outline" className="tabular-nums">
                {id.toUpperCase()}
              </Badge>
              <span className="min-w-0 truncate">{name(c.title)}</span>
            </p>
          </div>
          <Button ref={closeRefM} variant="ghost" size="icon" aria-label={JS(L, 'close')} onClick={requestClose} data-testid="jd-close-m">
            <X />
          </Button>
        </header>

        {/* Ảnh màn hoặc máy chạy thật */}
        <div className="relative min-h-0">
          {live ? (
            <iframe
              key={id + q}
              title={JS(L, 'liveT')}
              src={`/embed/${id}${q}`}
              data-testid="jd-frame"
              // Máy trong iframe có thể tự lấy focus khi tải xong: trả focus về nút đóng để ← → và Esc vẫn chạy.
              onLoad={() => {
                const back = () => document.activeElement?.tagName === 'IFRAME' && focusClose()
                back()
                window.setTimeout(back, 300)
              }}
              className="absolute top-1/2 left-1/2 aspect-[500/960] h-[calc(100%-2rem)] max-h-[960px] max-w-[calc(100%-2rem)] -translate-1/2 border-0 bg-transparent lg:h-[calc(100%-4rem)]"
            />
          ) : (
            <div
              className={cn('absolute inset-3 flex touch-none items-center justify-center select-none lg:inset-8', z.s > 1 ? 'cursor-grab active:cursor-grabbing' : 'cursor-zoom-in')}
              onPointerDown={onImgDown}
              onPointerMove={onImgMove}
              onPointerUp={onImgUp}
              onPointerCancel={onImgUp}
              onDoubleClick={onImgDbl}
              title={JS(L, 'zoomHint')}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                ref={img}
                key={id + lang}
                src={`/journey/${lang}/${id}.webp`}
                alt={name(c.title)}
                width={394}
                height={852}
                draggable={false}
                data-testid="jd-img"
                className="block h-auto max-h-full w-auto max-w-full rounded-[28px] lg:rounded-[40px] bg-muted object-contain shadow-xl ring-1 ring-foreground/10 transition-[scale,translate] duration-300 ease-[cubic-bezier(.2,0,0,1)]"
                style={{ translate: `${z.x}px ${z.y}px`, scale: String(z.s) }}
              />
            </div>
          )}
        </div>

        {/* Mô tả */}
        <aside data-chrome className="row-span-1 flex min-h-0 flex-col max-lg:border-t lg:row-span-2 lg:border-l">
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
            <Button ref={closeRef} variant="ghost" size="icon" aria-label={JS(L, 'close')} onClick={requestClose} data-testid="jd-close">
              <X />
            </Button>
          </header>
          <div className="flex flex-wrap items-center gap-2 px-6 pb-4 max-lg:px-4 max-lg:py-3">
            <ToggleGroup variant="outline" size="sm" spacing={0} aria-label={JS(L, 'liveT')} value={[live ? 'live' : 'shot']} onValueChange={(v: string[]) => v[0] && setLive(v[0] === 'live')}>
              <ToggleGroupItem value="shot" data-testid="jd-shot">
                {JS(L, 'shot')}
              </ToggleGroupItem>
              <ToggleGroupItem value="live" data-testid="jd-live">
                <Hand data-icon="inline-start" />
                {JS(L, 'live')}
              </ToggleGroupItem>
            </ToggleGroup>
            <Link href={caseHref(id, { ...DEFAULT_VIEW, lang, phase })} className={buttonVariants({ size: 'sm', variant: 'ghost' })} data-testid="jd-open">
              {JS(L, 'openCase')}
              <ExternalLink data-icon="inline-end" />
            </Link>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-6 max-lg:hidden">
            {sum && c.summary && (
              <dl className="mb-4 grid grid-cols-[max-content_1fr] gap-x-4 gap-y-1.5 text-sm">
                {sum.map((x, i) => (
                  <div key={i} className="contents">
                    <dt className="font-medium text-muted-foreground">{ui(L, `sumL${i}` as 'sumL0')}</dt>
                    <dd>{memberNames(x, ja)}</dd>
                  </div>
                ))}
                <dt className="font-medium text-muted-foreground">{ui(L, 'sumL3')}</dt>
                <dd>{refText(c.summary.sp, L)}</dd>
              </dl>
            )}
            {c.try && (
              <Alert role="note">
                <Hand />
                <AlertTitle>{ui(L, 'tryL')}</AlertTitle>
                <AlertDescription>{name(c.try)}</AlertDescription>
              </Alert>
            )}
          </div>
        </aside>

        {/* Trước / sau, nhánh của màn đang xem */}
        <footer data-chrome className="relative grid justify-items-center gap-2 px-4 pt-1 pb-4 max-lg:row-start-3 lg:col-start-2 lg:pb-6">
          {chips.length > 0 && (
            <div role="group" aria-label={JS(L, 'branches')} className="flex max-w-full gap-1.5 max-lg:w-full max-lg:overflow-x-auto max-lg:[scrollbar-width:none] lg:flex-wrap lg:justify-center">
              {chips.map((b) => (
                <Button key={b.id} variant="secondary" size="xs" data-testid="jd-branch" onClick={() => onGo(b.first)} className={cn('flex-none', b.error && 'text-destructive')}>
                  {b.title}
                  <ChevronRight data-icon="inline-end" />
                </Button>
              ))}
            </div>
          )}
          <div className="flex items-center gap-2">
            <Button variant="outline" disabled={!prev} onClick={() => prev && onGo(prev)} data-testid="jd-prev" className="w-[min(200px,40vw)] justify-start">
              <ChevronLeft data-icon="inline-start" />
              <span className="truncate">{JS(L, 'prev')}</span>
              {prev && <span className="ml-auto text-muted-foreground tabular-nums">{prev.toUpperCase()}</span>}
            </Button>
            <span className="min-w-14 text-center text-xs text-muted-foreground tabular-nums">
              {idx + 1} / {seq.length}
            </span>
            <Button variant="outline" disabled={!next} onClick={() => next && onGo(next)} data-testid="jd-next" className="w-[min(200px,40vw)] justify-end">
              {next && <span className="mr-auto text-muted-foreground tabular-nums">{next.toUpperCase()}</span>}
              <span className="truncate">{JS(L, 'next')}</span>
              <ChevronRight data-icon="inline-end" />
            </Button>
          </div>
        </footer>
      </div>
    </div>
  )
}
