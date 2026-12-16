'use client'
// Màn live của nghệ sĩ (scrLive của v2.29), chiều dọc.
// Số đo theo v2.29: thanh trên top 62.75; chip top 114.6; sân khấu từ 161, cao 395.7; bình luận từ 567.6 đến cách đáy 87.3; ô nhập đáy cao 84.6.
import { Eye, ImagePlus, Mic, MicOff, RefreshCcw, Users, Video, VideoOff, X } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { tr, type AppKey } from '@/i18n/app'
import { prepActions } from '@/lib/sim/actions'
import { usePhoneEnv, useSim } from '@/lib/sim/context'
import { cn } from '@/lib/utils'
import { CommentList } from '../live/CommentList'
import { K, place, STAGE_PORT, VP } from '../live/geometry'
import { Tile } from '../live/Tile'
import { GlassButton } from '../parts/GlassButton'
import { ShareIcon } from '../parts/icons'

const fmt = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  return (h ? h + ':' + String(m).padStart(2, '0') : String(m).padStart(2, '0')) + ':' + String(s % 60).padStart(2, '0')
}
const num = (n: number) => n.toLocaleString('en-US')

export function LiveScreen() {
  const { lang } = usePhoneEnv()
  const t = (k: AppKey, ...v: (string | number)[]) => tr(lang, k, ...v)
  const hosts = useSim((s) => s.hosts)
  const cover = useSim((s) => s.mode === 'cover')
  const p2 = useSim((s) => s.p2)
  const tiles = place(hosts, STAGE_PORT(cover))

  return (
    <div className="dark absolute inset-0 bg-background text-foreground" data-testid="screen-live">
      <TopBar />
      {!cover && (
        <div className="absolute inset-x-4 z-6 flex items-center gap-[8.19px]" style={{ top: 114.6 }}>
          <Badge variant="secondary" aria-label={`${t('stage')} ${hosts.length}/12`} data-testid="stage-chip">
            <Users data-icon="inline-start" />
            {hosts.length}/12
          </Badge>
          <Viewers />
        </div>
      )}
      <div data-testid="stage">
        {tiles.map((x) => (
          <Tile key={x.h.id} {...x} />
        ))}
      </div>
      {!cover && (
        <>
          <CommentList style={{ left: 16, right: 16, top: 398 * K + VP, bottom: 64 * K }} />
          <form className="absolute inset-x-0 bottom-0 z-6 flex h-[84.6px] items-center gap-[10.92px] px-4 pb-[19.1px]" onSubmit={(e) => e.preventDefault()}>
            <input
              className="h-11 min-w-0 flex-1 rounded-[22px] border border-transparent bg-white/7.5 px-3 py-1 text-base text-foreground outline-none placeholder:text-muted-foreground focus:border-white/40"
              placeholder={t('comment')}
              aria-label={t('comment')}
              autoComplete="off"
              maxLength={100}
              enterKeyHint="send"
            />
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
          </form>
        </>
      )}
    </div>
  )
}

/** Thanh trên: X kết thúc (v2.14), nhãn LIVE kính mờ chấm đỏ (phase 2: đồng hồ), đổi camera, camera, mic. */
function TopBar() {
  const { lang } = usePhoneEnv()
  const s = useSim((x) => x)
  const a = prepActions(s)
  const t = (k: AppKey) => tr(lang, k)
  return (
    <div className="absolute inset-x-4 z-6 flex items-center gap-[8.19px]" style={{ top: 62.75 }}>
      <GlassButton aria-label={t('endConfirm')} data-testid="end">
        <X />
      </GlassButton>
      <span
        className="inline-flex h-5 items-center gap-1.5 rounded-full border border-white/22 bg-black/40 px-2 text-xs font-semibold tracking-[.02em] text-white tabular-nums backdrop-blur-[16px]"
        data-testid="live-badge"
      >
        <i aria-hidden className="block size-[8.19px] rounded-full" style={{ background: 'oklch(0.637 0.237 25.331)' }} />
        {s.p2 ? fmt(s.now - s.liveStart) : 'LIVE'}
      </span>
      <span className="flex-1" />
      <GlassButton aria-label={t('flip')} className={cn(!s.cam && 'opacity-50')} aria-disabled={!s.cam || undefined} onClick={a.flip}>
        <RefreshCcw />
      </GlassButton>
      <GlassButton aria-label={t('camera')} aria-pressed={s.cam} onClick={a.cam}>
        {s.cam ? <Video /> : <VideoOff />}
      </GlassButton>
      <GlassButton aria-label={t('mic')} aria-pressed={s.mic} onClick={a.mic}>
        {s.mic ? <Mic /> : <MicOff />}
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
