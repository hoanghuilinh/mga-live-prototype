'use client'
// Màn live của nghệ sĩ (scrLive của v2.29), chiều dọc.
// Số đo theo v2.29: thanh trên top 62.75; chip top 114.6; sân khấu từ 161, cao 395.7; bình luận từ 567.6 đến cách đáy 87.3; ô nhập đáy cao 84.6.
import { Eye, ImagePlus, Mic, MicOff, RefreshCcw, Repeat, Users, Video, VideoOff, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { tr, type AppKey } from '@/i18n/app'
import { liveActions } from '@/lib/sim/actions'
import { usePhoneEnv, useSim, useSimApi } from '@/lib/sim/context'
import { fmt, num } from '@/lib/format'
import { cn } from '@/lib/utils'
import { KB_H } from '@/components/device/Keyboard'
import { CommentInput, KB_MOVE } from '../live/CommentInput'
import { CommentList } from '../live/CommentList'
import { focusPlace, K, place, STAGE_PORT, VP } from '../live/geometry'
import { Tile } from '../live/Tile'
import { GlassButton } from '../parts/GlassButton'
import { DotsIcon, ShareIcon } from '../parts/icons'

export function LiveScreen() {
  const { lang } = usePhoneEnv()
  const t = (k: AppKey, ...v: (string | number)[]) => tr(lang, k, ...v)
  const a = liveActions(useSimApi(), lang)
  const hosts = useSim((x) => x.hosts)
  const p2 = useSim((x) => x.p2)
  const cover = useSim((x) => x.mode === 'cover')
  const kb = useSim((x) => x.kb)

  return (
    <div className="dark absolute inset-0 bg-background text-foreground" data-testid="screen-live">
      <TopBar />
      <div className="absolute inset-x-4 z-6 flex items-center gap-[8.19px]" style={{ top: 114.6 }}>
        {cover ? (
          <CoverChip />
        ) : (
          <>
            <Badge variant="secondary" aria-label={`${t('stage')} ${hosts.length}/12`} data-testid="stage-chip">
              <Users data-icon="inline-start" />
              {hosts.length}/12
            </Badge>
            <Viewers />
          </>
        )}
      </div>
      <Stage cover={cover} onTile={a.tile} onMore={a.tileMenu} />
      {cover ? (
        <div className="absolute inset-x-4 z-6" style={{ bottom: 22 * K }}>
          <Button size="lg" className="w-full" onClick={a.toCamera} data-testid="to-camera">
            <Video data-icon="inline-start" />
            {t('goLive')}
          </Button>
          <p className="mt-[8.19px] text-center text-xs text-muted-foreground">{t('switchHint')}</p>
        </div>
      ) : (
        <>
          {kb && <div aria-hidden className="pointer-events-none absolute inset-x-0 z-9 h-[354.79px] bg-linear-to-b from-transparent via-black/88 via-38% to-black/94" style={{ bottom: KB_H }} data-testid="kb-scrim" />}
          <CommentList
            style={{ left: 16, right: 16, top: 398 * K + VP, bottom: 64 * K, transform: kb ? `translateY(${-KB_H}px)` : undefined }}
            className={cn(KB_MOVE, kb && 'z-11')}
            onComment={a.cmenu}
            onPinned={a.pinBar}
          />
          <CommentInput
            pin
            extra={
              <>
                <GlassButton aria-label={t('mediaBtn')}>
                  <ImagePlus />
                </GlassButton>
                {p2 && (
                  <>
                    <GlassButton aria-label={t('share')}>
                      <ShareIcon />
                    </GlassButton>
                    <GlassButton aria-label={t('participants')}>
                      <Users />
                    </GlassButton>
                  </>
                )}
              </>
            }
          />
        </>
      )}
    </div>
  )
}

/** Sân khấu: lưới ô vuông, hoặc chế độ phóng to (ô lớn và dải ô nhỏ cuộn ngang). */
function Stage({ cover, onTile, onMore }: { cover: boolean; onTile: (id: string) => void; onMore: (id: string) => void }) {
  const { lang } = usePhoneEnv()
  const hosts = useSim((x) => x.hosts)
  const focus = useSim((x) => x.focus)
  const area = STAGE_PORT(cover)
  const f = focus ? focusPlace(hosts, area, focus) : null
  if (!f)
    return (
      <div data-testid="stage">
        {place(hosts, area).map((x) => (
          <Tile key={x.h.id} {...x} onTap={() => onTile(x.h.id)} />
        ))}
      </div>
    )
  const more = f.main.h.guest ? (
    <GlassButton
      aria-label="menu"
      className="absolute right-[8.19px] bottom-[8.19px]"
      onClick={(e) => {
        e.stopPropagation()
        onMore(f.main.h.id)
      }}
      data-testid="tile-more"
    >
      <DotsIcon />
    </GlassButton>
  ) : undefined
  return (
    <div data-testid="stage" data-focus={focus}>
      <Tile {...f.main} onTap={() => onTile(f.main.h.id)} more={more} />
      <div
        role="listbox"
        aria-label={tr(lang, 'stripLbl', hosts.length)}
        className="absolute z-4 [mask-image:linear-gradient(90deg,transparent,#000_13.65px,#000_calc(100%-24.56px),transparent)]"
        style={{ left: f.strip.x, top: f.strip.y, width: f.strip.w, height: f.strip.h }}
        data-testid="strip"
      >
        <div className="flex h-full snap-x snap-proximity gap-[8.19px] overflow-x-auto overflow-y-hidden overscroll-contain px-[13.65px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {hosts.map((h) => (
            <Tile key={h.id} h={h} w288={48} strip={{ on: h.id === focus }} onTap={() => onTile(h.id)} />
          ))}
        </div>
      </div>
    </div>
  )
}

/** Thanh trên: X kết thúc (v2.14), nhãn LIVE kính mờ chấm đỏ (phase 2: đồng hồ), đổi camera, camera, mic. */
function TopBar() {
  const { lang } = usePhoneEnv()
  const a = liveActions(useSimApi(), lang)
  const cam = useSim((x) => x.cam)
  const mic = useSim((x) => x.mic)
  const t = (k: AppKey) => tr(lang, k)
  return (
    <div className="absolute inset-x-4 z-6 flex items-center gap-[8.19px]" style={{ top: 62.75 }}>
      <GlassButton aria-label={t('endConfirm')} data-testid="end" onClick={a.end}>
        <X />
      </GlassButton>
      <span
        className="inline-flex h-5 items-center gap-1.5 rounded-full border border-white/22 bg-black/40 px-2 text-xs font-semibold tracking-[.02em] text-white tabular-nums backdrop-blur-[16px]"
        data-testid="live-badge"
      >
        <i aria-hidden className="block size-[8.19px] rounded-full" style={{ background: 'oklch(0.637 0.237 25.331)' }} />
        <LiveTimer />
      </span>
      <span className="flex-1" />
      <GlassButton aria-label={t('flip')} className={cn(!cam && 'opacity-50')} aria-disabled={!cam || undefined} onClick={a.flip}>
        <RefreshCcw />
      </GlassButton>
      <GlassButton aria-label={t('camera')} aria-pressed={cam} onClick={a.cam}>
        {cam ? <Video /> : <VideoOff />}
      </GlassButton>
      <GlassButton aria-label={t('mic')} aria-pressed={mic} onClick={a.mic}>
        {mic ? <Mic /> : <MicOff />}
      </GlassButton>
    </div>
  )
}

function Viewers() {
  const viewers = useSim((s) => s.viewers)
  return (
    <Badge variant="secondary" data-testid="viewers">
      <Eye data-icon="inline-start" />
      <span className="tabular-nums">{num(viewers)}</span>
    </Badge>
  )
}

/** Phase 2: đồng hồ phiên live thay chữ LIVE (phase 1 không đếm giờ, cần BE). */
function LiveTimer() {
  const v = useSim((x) => (x.p2 ? fmt(x.now - x.liveStart) : 'LIVE'))
  return <>{v}</>
}

/** A6: chip ふた絵映像を配信中 và thời gian đã phát video chờ. */
function CoverChip() {
  const { lang } = usePhoneEnv()
  const d = useSim((x) => fmt(x.now - x.coverStart))
  return (
    <Badge variant="secondary" data-testid="cover-chip">
      <Repeat data-icon="inline-start" />
      {tr(lang, 'coverLive')} <span className="text-muted-foreground tabular-nums">{d}</span>
    </Badge>
  )
}
