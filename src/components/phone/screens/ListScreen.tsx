'use client'
// Màn danh sách live (scrList của v2.29): A1, D1, D22, D23, E8, P12.
// Số đo theo v2.29 (pt = px): thanh tiêu đề top 57.25 cao 62.75; danh sách top 136.4, lề 16, cách nhau 12.
import { Eye, LoaderCircle, Radio, RotateCcw, WifiOff, X } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Skeleton } from '@/components/ui/skeleton'
import { tr } from '@/i18n/app'
import { useSim, usePhoneEnv } from '@/lib/sim/context'
import { listActions } from '@/lib/sim/actions'
import { cn } from '@/lib/utils'

const num = (n: number) => n.toLocaleString('en-US')

/** Thẻ live: bo 16, viền mảnh 6% và bóng nhẹ (v2.22), ảnh 16:9 rộng hết thẻ (v2.24). */
const LIVE_CARD = 'gap-4 rounded-[16px] pt-0 shadow-[0_0_0_1px_color-mix(in_oklab,var(--foreground)_6%,transparent),0_1px_2px_rgba(0,0,0,.04),0_2px_6px_rgba(0,0,0,.04)] ring-0'

export function ListScreen() {
  const { lang } = usePhoneEnv()
  const s = useSim((x) => x)
  const a = listActions(s, lang)
  const artist = s.role === 'artist'
  const n = s.hosts.length
  const st = s.listState

  let body
  if (st === 'loading') {
    body = (
      <>
        <div role="status" aria-label={tr(lang, 'listLoading')} className="flex justify-center py-1 text-muted-foreground">
          <LoaderCircle className="motion-safe:animate-spin" style={{ width: 24.56, height: 24.56 }} />
        </div>
        {[true, false].map((withFooter, i) => (
          <Card key={i} size="sm" aria-hidden className={LIVE_CARD}>
            <Skeleton className="aspect-video w-full rounded-none" />
            <CardHeader>
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </CardHeader>
            {withFooter && (
              <CardFooter>
                <Skeleton className="h-9 w-full rounded-full" />
              </CardFooter>
            )}
          </Card>
        ))}
      </>
    )
  } else if (st === 'empty' || st === 'offline') {
    const off = st === 'offline'
    const Icon = off ? WifiOff : Radio
    body = (
      <Empty className="mt-16 gap-4 p-12" data-testid="list-empty">
        <EmptyHeader className="gap-2">
          <EmptyMedia variant="icon">
            <Icon />
          </EmptyMedia>
          <EmptyTitle>{tr(lang, off ? 'offT' : 'emptyT')}</EmptyTitle>
          <EmptyDescription className="text-sm leading-5">{tr(lang, off ? 'offD' : 'emptyD')}</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button variant="outline" onClick={a.listRetry}>
            <RotateCcw data-icon="inline-start" />
            {tr(lang, off ? 'retryL' : 'refresh')}
          </Button>
        </EmptyContent>
      </Empty>
    )
  } else {
    body = (
      <>
        <Card size="sm" className={LIVE_CARD} data-testid="live-card">
          <div className={cn('ph-fill relative aspect-video w-full', s.thumb % 2 ? 'bg-[url(/assets/ph-thumb1.webp)]' : 'bg-[url(/assets/ph-thumb2.webp)]')}>
            {/* Lớp tối phía trên ảnh để nhãn ON AIR luôn đọc được. */}
            <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[87.33px] bg-linear-to-b from-black/78 to-transparent" />
            <OnAir />
            {n > 0 && s.p2 && (
              <div className="absolute bottom-2 left-2 flex items-center" data-testid="hosts-on">
                {s.hosts.slice(0, 3).map((h, i) => (
                  <i
                    key={h.id}
                    aria-hidden
                    className="ph-fill inline-block size-[27.29px] shrink-0 rounded-full border-[2.73px] border-background bg-muted"
                    style={{ marginLeft: i ? -10.91 : 0, backgroundImage: `url(/assets/ph-av-${h.name.toLowerCase()}.webp)` }}
                  />
                ))}
                <Badge variant="secondary" className="ml-1.5">
                  {tr(lang, 'hostsOn', n)}
                </Badge>
              </div>
            )}
          </div>
          <CardHeader>
            <CardTitle className="leading-none">{tr(lang, 'prog1')}</CardTitle>
            <CardDescription className="flex items-center gap-1.5 leading-5">
              {tr(lang, 'prog1d')}
              <Eye style={{ width: 16.37, height: 16.37 }} />
              {num(s.viewers)}
            </CardDescription>
          </CardHeader>
          <CardFooter className={cn('grid gap-2', artist ? 'grid-cols-2' : 'grid-cols-1')}>
            <Button variant={artist ? 'outline' : 'default'} className="w-full" onClick={a.join}>
              {tr(lang, 'join')}
            </Button>
            {artist && (
              <Button className="w-full" onClick={a.golive}>
                {tr(lang, 'goLive')}
              </Button>
            )}
          </CardFooter>
        </Card>
        <Card size="sm" className={LIVE_CARD}>
          <div className="ph-fill relative aspect-video w-full bg-[url(/assets/ph-thumbup.webp)]">
            {s.p2 && (
              <Badge variant="secondary" className="absolute top-2 left-2">
                {tr(lang, 'upcoming')}
              </Badge>
            )}
          </div>
          <CardHeader>
            <CardTitle className="leading-none">{tr(lang, 'prog2')}</CardTitle>
            <CardDescription className="leading-5">{tr(lang, 'prog2d')}</CardDescription>
          </CardHeader>
        </Card>
      </>
    )
  }

  return (
    <div className="absolute inset-0 bg-background" data-testid="screen-list">
      <header className="absolute inset-x-0 flex items-center justify-between border-b px-1" style={{ top: 57.25, height: 62.75 }}>
        <Button variant="ghost" size="icon" aria-label={tr(lang, 'closeL')} onClick={a.listExit}>
          <X className="size-5" />
        </Button>
        <h1 className="absolute left-1/2 -translate-x-1/2 text-lg font-medium">LIVE</h1>
        <Button
          variant="ghost"
          size="icon"
          aria-label={tr(lang, 'refresh')}
          disabled={st === 'loading'}
          aria-busy={st === 'loading' || undefined}
          onClick={a.listRetry}
        >
          <RotateCcw className="size-5" />
        </Button>
      </header>
      <div className="absolute inset-x-4 flex flex-col gap-3" style={{ top: 136.4 }}>
        {body}
      </div>
    </div>
  )
}

/** Nhãn ON AIR trên thẻ: đỏ đậm, chữ trắng đậm, bóng nhẹ; cách góc ảnh 8, bo 8 (đồng tâm với góc thẻ 16), v2.22. */
function OnAir() {
  return (
    <span
      className="absolute top-2 left-2 inline-flex h-5 items-center gap-[5px] rounded-[8px] px-[7px] text-xs font-bold tracking-[.03em] text-white shadow-[0_1px_3px_rgba(0,0,0,.3)]"
      style={{ background: 'oklch(0.505 0.213 27.518)' }}
    >
      <i aria-hidden className="block size-[8.19px] rounded-full bg-white" />
      ON AIR
    </span>
  )
}
