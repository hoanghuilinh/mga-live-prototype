'use client'

// Màn chi tiết của Toàn cảnh luồng: máy chạy thật (iframe /embed) bên trái, mô tả case bên phải.
import Link from 'next/link'
import { useEffect, useRef } from 'react'
import { ChevronLeft, ChevronRight, ExternalLink, Hand, X } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button, buttonVariants } from '@/components/ui/button'
import { getCase, isPhase2Only, memberNames } from '@/cases/registry'
import { refText, ui, type UiLang } from '@/i18n/ui'
import { caseHref, DEFAULT_VIEW, type Lang } from '@/lib/url-state'
import { cn } from '@/lib/utils'
import { JS } from './strings'

type Props = {
  id: string
  lang: Lang
  where: string
  prev?: string
  next?: string
  onGo: (id: string) => void
  onClose: () => void
}

export function JourneyDetail({ id, lang, where, prev, next, onGo, onClose }: Props) {
  const L: UiLang = lang === 'ja' ? 'ja' : 'vi'
  const ja = L === 'ja'
  const c = getCase(id)
  const closeRef = useRef<HTMLButtonElement>(null)
  const phase = isPhase2Only(id) ? 2 : 1
  const name = (x: { vi: string; ja: string }) => memberNames(ja ? x.ja : x.vi, ja)
  const sum = c?.summary ? (ja ? c.summary.ja : (c.summary.vi ?? c.summary.en)) : null

  useEffect(() => {
    closeRef.current?.focus()
  }, [])
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowLeft' && prev) onGo(prev)
      else if (e.key === 'ArrowRight' && next) onGo(next)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [prev, next, onGo, onClose])

  if (!c) return null
  const q = `?lang=${lang}${phase === 2 ? '&phase=2' : ''}`
  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-2 md:p-4" data-testid="jd">
      <div aria-hidden className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="jd-title"
        className="relative grid h-full max-h-[1000px] w-full max-w-5xl grid-rows-[auto_minmax(0,1fr)] overflow-hidden rounded-4xl bg-background shadow-xl ring-1 ring-foreground/5 md:grid-cols-[auto_minmax(0,1fr)] md:grid-rows-1"
      >
        <div className="grid min-h-0 place-items-center overflow-hidden p-3 max-md:h-[52dvh] max-md:border-b md:border-r md:p-4">
          <iframe
            key={id + q}
            title={JS(L, 'liveT')}
            src={`/embed/${id}${q}`}
            data-testid="jd-frame"
            // Máy trong iframe có thể tự lấy focus khi tải xong: trả focus về hộp chi tiết để ← → và Esc vẫn chạy.
            onLoad={() => {
              const back = () => document.activeElement?.tagName === 'IFRAME' && closeRef.current?.focus()
              back()
              window.setTimeout(back, 300)
            }}
            className="aspect-[500/960] h-full max-w-full border-0 bg-transparent max-md:h-[calc(52dvh-24px)]"
          />
        </div>
        <div className="flex min-h-0 flex-col">
          <header className="flex items-start gap-2 px-6 pt-5 pb-3">
            <div className="grid min-w-0 flex-1 gap-1">
              <p className="text-sm text-muted-foreground">{where}</p>
              <h2 id="jd-title" className="flex items-baseline gap-2 text-xl font-semibold tracking-tight">
                <Badge variant="outline" className="translate-y-[-2px] tabular-nums">
                  {id.toUpperCase()}
                </Badge>
                <span>{name(c.title)}</span>
              </h2>
            </div>
            <Button ref={closeRef} variant="ghost" size="icon" aria-label={JS(L, 'close')} onClick={onClose} data-testid="jd-close">
              <X />
            </Button>
          </header>
          <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-4">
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
          <footer className="flex flex-wrap items-center gap-2 border-t px-6 py-3">
            <Button variant="outline" size="sm" disabled={!prev} onClick={() => prev && onGo(prev)} data-testid="jd-prev">
              <ChevronLeft data-icon="inline-start" />
              {JS(L, 'prev')}
              {prev && <span className="text-muted-foreground tabular-nums">{prev.toUpperCase()}</span>}
            </Button>
            <Button variant="outline" size="sm" disabled={!next} onClick={() => next && onGo(next)} data-testid="jd-next">
              {JS(L, 'next')}
              {next && <span className="text-muted-foreground tabular-nums">{next.toUpperCase()}</span>}
              <ChevronRight data-icon="inline-end" />
            </Button>
            <Link
              href={caseHref(id, { ...DEFAULT_VIEW, lang, phase })}
              className={cn(buttonVariants({ size: 'sm' }), 'ml-auto')}
              data-testid="jd-open"
            >
              {JS(L, 'openCase')}
              <ExternalLink data-icon="inline-end" />
            </Link>
          </footer>
        </div>
      </div>
    </div>
  )
}
