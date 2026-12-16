'use client'
// Màn fan khi chưa có hình: đang vào phòng (D11, scrJoining), chưa ai phát (P23, phase 2) và link của buổi đã kết thúc (P20, scrLinkEnded).
import { ChevronRight, LoaderCircle, X } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { tr, type AppKey } from '@/i18n/app'
import { fanActions } from '@/lib/sim/fan'
import { usePhoneEnv, useSim, useSimApi } from '@/lib/sim/context'
import { cn } from '@/lib/utils'
import { CommentInput } from '../live/CommentInput'
import { K, VP } from '../live/geometry'
import { WaitHero } from '../live/WaitHero'
import { GlassButton } from '../parts/GlassButton'
import { BackIcon, ShareIcon } from '../parts/icons'

const SK = 'rounded-full bg-muted'

/** D11: khung xương giữ đúng bố cục màn xem; nền vùng video là thumbnail chương trình làm mờ. */
export function FanJoining() {
  const { lang } = usePhoneEnv()
  const a = fanActions(useSimApi(), lang)
  return (
    <div className="dark absolute inset-0 bg-background text-foreground" aria-busy data-testid="screen-fanWatch" data-joining>
      <div className="absolute inset-x-4 z-6 flex items-center gap-[8.19px]" style={{ top: 62.75 }}>
        <GlassButton aria-label={tr(lang, 'closeL')} onClick={a.toList} data-testid="fan-back">
          <BackIcon />
        </GlassButton>
        <Skeleton className={cn(SK, 'h-[27.3px] w-[54.6px]')} />
        <Skeleton className={cn(SK, 'h-[27.3px] w-[76.4px]')} />
      </div>
      <div className="absolute left-4 flex gap-[13.65px]" style={{ top: 72 * K + VP }}>
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className={cn(SK, 'h-[21.8px] w-[87.3px]')} />
        ))}
      </div>
      <div className="absolute overflow-hidden rounded-[14px]" style={{ left: 16, top: 100 * K + VP, width: 361, height: 290 * K }}>
        <div aria-hidden className="ph-fill absolute -inset-[19.1px] scale-[1.08] bg-[url(/assets/ph-thumb1.webp)] blur-[19.1px] brightness-50" />
        <div className="absolute inset-0 grid place-items-center">
          <span role="status" className="flex flex-col items-center gap-2 text-sm font-medium" data-testid="joining">
            <LoaderCircle aria-hidden className="size-[35.5px] animate-spin" />
            {tr(lang, 'joining')}
          </span>
        </div>
      </div>
      <div className="absolute inset-x-4 flex flex-col gap-[16.38px]" style={{ top: 410 * K + VP }}>
        {['62%', '48%', '70%', '40%', '56%'].map((w) => (
          <Skeleton key={w} className={cn(SK, 'h-[13.6px]')} style={{ width: w }} />
        ))}
      </div>
      <CommentInput />
    </div>
  )
}

/** Thẻ buổi tiếp theo (upcomingItem của v2.29): Item outline, ảnh 16:9, nhãn 配信予定; bấm được, có mũi tên cuối dòng (v3.03). */
function Upcoming({ t, onOpen }: { t: (k: AppKey) => string; onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="mt-4 flex w-full items-center gap-3.5 rounded-[18px] border px-4 py-3.5 text-left outline-none transition-colors hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/30 active:bg-muted"
      data-testid="upcoming"
    >
      <span aria-hidden className="ph-fill h-[54.6px] w-[98.3px] flex-none rounded-[8px] bg-[url(/assets/ph-thumbup.webp)]" />
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="text-base leading-[22px] font-medium">{t('prog2')}</span>
        <span className="flex items-center gap-1.5 text-sm leading-5 text-muted-foreground">
          <Badge variant="secondary">{t('upcoming')}</Badge>
          {t('prog2d')}
        </span>
      </span>
      <ChevronRight aria-hidden className="size-5 flex-none text-muted-foreground" />
    </button>
  )
}

/** Chưa có người phát (P23) hoặc mở link của buổi đã kết thúc (P20): vùng video tối phía trên, thông tin chương trình bên dưới. */
export function FanEmpty() {
  const { lang } = usePhoneEnv()
  const t = (k: AppKey) => tr(lang, k)
  const api = useSimApi()
  const a = fanActions(api, lang)
  const p2 = useSim((x) => x.p2)
  const ended = useSim((x) => x.linkEnded)
  // Chỉ có ở chiều dọc: P20 không xoay ngang (Phone.tsx), P23 ngang có bố cục riêng (FanWatchScreen).
  const vp = VP
  const box = { x: 0, y: 24 * K + vp, w: 393, h: 162 * K }
  // Bấm thẻ buổi tiếp theo: app thật mở trang chương trình; prototype báo bằng toast (docs/01 mục 3c.10).
  const openProg = () => api.showToast(t('openProgT'), { icon: 'info' })
  return (
    <div className="absolute inset-0 bg-background text-foreground" data-testid="screen-fanWatch" data-empty={ended ? 'ended' : 'wait'}>
      <div aria-hidden className="dark absolute inset-x-0 top-0 bg-background" style={{ height: box.y + box.h }} />
      {ended ? (
        <>
          <div aria-hidden className="ph-fill absolute bg-[url(/assets/ph-thumb1.webp)] brightness-40 grayscale" style={{ left: 0, top: box.y, width: 393, height: box.h }} />
          <div className="dark absolute z-3 grid place-items-center" style={{ left: 0, top: box.y, width: 393, height: box.h }}>
            <Badge variant="outline">{t('ended')}</Badge>
          </div>
        </>
      ) : (
        <WaitHero full={false} box={box} square />
      )}
      <div className="dark absolute right-4 z-6 flex gap-[8.19px]" style={{ top: 65.5 - VP + vp }}>
        {p2 && !ended && (
          <GlassButton aria-label={t('share')} onClick={a.share} data-testid="share-btn">
            <ShareIcon />
          </GlassButton>
        )}
        <GlassButton aria-label={t('closeL')} onClick={a.toList} data-testid="fan-close">
          <X />
        </GlassButton>
      </div>
      {/* Lề 16 pt như mọi màn (v2.29 viết 14 ở hệ 288 nên lệch 19,1 pt). */}
      <div className="absolute inset-x-4" style={{ top: 200 * K + vp }}>
        {ended ? (
          <>
            <h2 className="text-xl leading-7 font-medium">{t('linkEnded')}</h2>
            <p className="text-sm leading-5 text-muted-foreground">{t('prog1')}</p>
            <Upcoming t={t} onOpen={openProg} />
            <p className="mt-[14px] text-sm leading-5 text-muted-foreground">{t('linkEndedSub')}</p>
            <Button variant="outline" className="mt-6 w-full" onClick={a.toList} data-testid="to-list">
              {t('toList')}
            </Button>
          </>
        ) : (
          <>
            <h2 className="text-lg leading-7 font-medium">{t('prog1')}</h2>
            <p className="text-sm leading-5 text-muted-foreground">{t('waitSub')}</p>
            <Upcoming t={t} onOpen={openProg} />
          </>
        )}
      </div>
    </div>
  )
}
