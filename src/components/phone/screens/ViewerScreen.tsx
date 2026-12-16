'use client'
// Màn xem của nghệ sĩ (scrViewer của v2.29, B1 đến B3, P18): vào xem buổi live, chưa lên sóng.
// Không có ô của mình, không xin quyền camera/mic; 配信に参加 sang màn chuẩn bị. Chưa ai phát: ảnh chờ và 配信を始める.
import { useLayoutEffect, useRef, useState } from 'react'
import { Bell, Check, Eye, Info, Video } from 'lucide-react'
import { Alert, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { tr, type AppKey } from '@/i18n/app'
import { liveActions } from '@/lib/sim/actions'
import { usePhoneEnv, useSim, useSimApi } from '@/lib/sim/context'
import { cn } from '@/lib/utils'
import { kbHeight } from '@/components/device/Keyboard'
import { CommentInput, KB_MOVE } from '../live/CommentInput'
import { CommentList } from '../live/CommentList'
import { K, STAGE_LAND, VP } from '../live/geometry'
import { WaitHero } from '../live/WaitHero'
import { GlassButton } from '../parts/GlassButton'
import { BackIcon, ShareIcon } from '../parts/icons'
import { LiveBadge, Stage } from './LiveScreen'

/** Vùng sân khấu màn xem (hệ 288): bắt đầu cao hơn màn live vì không có hàng chip thứ hai. */
const VIEW_STAGE = { x: 11.725, y: 76, w: 264.55, h: 300 }
/** Ảnh chờ màn dọc (hệ 288) đổi sang pt. */
const WAIT_PORT = { x: 16, y: 72 * K + VP, w: 361, h: 452 * K }
/** Ảnh chờ màn ngang: đúng vùng sân khấu ngang. */
const WAIT_LAND = { x: STAGE_LAND.x * K, y: STAGE_LAND.y * K, w: STAGE_LAND.w * K, h: STAGE_LAND.h * K }

export function ViewerScreen() {
  const { lang, land } = usePhoneEnv()
  const t = (k: AppKey) => tr(lang, k)
  const a = liveActions(useSimApi(), lang)
  const p2 = useSim((x) => x.p2)
  const n = useSim((x) => x.hosts.filter((h) => !h.self).length)
  const kb = useSim((x) => x.kb)
  const full = n >= 12
  const lift = kb ? `translateY(${-kbHeight(land)}px)` : undefined

  const head = (
    <>
      <GlassButton aria-label={t('toList')} onClick={a.toList} data-testid="viewer-back">
        <BackIcon />
      </GlassButton>
      <Badge variant="secondary" className="shrink-0" data-testid="view-mode">
        <Eye data-icon="inline-start" />
        {t('viewMode')}
      </Badge>
      {n > 0 && <LiveBadge />}
    </>
  )
  const share = p2 && (
    <GlassButton aria-label={t('share')}>
      <ShareIcon />
    </GlassButton>
  )
  const go = (w: boolean) => (
    <Button className={cn(w && 'w-full')} disabled={full} aria-disabled={full || undefined} onClick={a.viewerGoLive} data-testid="viewer-go">
      <Video data-icon="inline-start" />
      {t(n ? 'joinStream' : 'startFirst')}
    </Button>
  )

  if (land)
    return (
      <div className="dark absolute inset-0 bg-background text-foreground" data-testid="screen-viewer">
        <div
          aria-hidden
          className="absolute top-[10.92px] right-[10.92px] bottom-[10.92px] z-4 w-[267.46px] rounded-[14px] bg-white/6 shadow-[inset_0_0_0_1px_rgb(255_255_255/.06)]"
          data-testid="lpanel"
        />
        <div className="absolute top-[10.92px] left-[10.92px] z-6 flex h-[43.67px] max-w-[341.15px] items-center gap-[8.19px]" data-testid="ltop">
          {head}
        </div>
        {n ? <Stage self={false} onTile={a.tile} /> : <WaitHero full={false} box={WAIT_LAND} />}
        {n ? (
          <>
            <CommentList
              style={{ right: 21.83, width: 245.63, top: 21.83, bottom: 102 * K, transform: lift }}
              className={cn(KB_MOVE, 'z-5', kb && 'z-11')}
            />
            <div className="absolute right-[19.1px] bottom-[76.42px] z-6 w-[251.08px]">{go(true)}</div>
            <CommentInput extra={share} />
          </>
        ) : (
          <div className="absolute right-[19.1px] bottom-[19.1px] z-6 w-[251.08px]">{go(true)}</div>
        )}
      </div>
    )

  return (
    <div className="dark absolute inset-0 bg-background text-foreground" data-testid="screen-viewer">
      <div className="absolute inset-x-4 z-6 flex items-center gap-[8.19px]" style={{ top: 62.75 }}>
        {head}
      </div>
      {n ? (
        <>
          <Stage self={false} box={VIEW_STAGE} onTile={a.tile} />
          <ViewerComments full={full} lift={lift} kb={kb} />
          <CommentInput
            extra={
              <>
                {share}
                {go(false)}
              </>
            }
          />
        </>
      ) : (
        <>
          <WaitHero full box={WAIT_PORT} />
          <div className="absolute inset-x-4 z-6 flex flex-col items-center gap-[10.92px]" style={{ bottom: 18 * K }}>
            {/* Nút lớn 44 pt như mọi nút trong điện thoại; lề 16 pt (bản cũ 21.8 do viết 16 ở hệ 288). */}
            <Button size="lg" className="w-full" onClick={a.viewerGoLive} data-testid="viewer-go">
              <Video data-icon="inline-start" />
              {t('startFirst')}
            </Button>
            <p className="text-xs text-muted-foreground">{t('toPrepHint')}</p>
          </div>
        </>
      )}
    </div>
  )
}

/** Bình luận màn xem; sân khấu đủ 12 người thì thêm khung lý do (P18: nút báo khi có chỗ), bình luận dừng cách khung 8 pt (v2.13). */
function ViewerComments({ full, lift, kb }: { full: boolean; lift?: string; kb: boolean }) {
  const { lang } = usePhoneEnv()
  const a = liveActions(useSimApi(), lang)
  const p2 = useSim((x) => x.p2)
  const slotOn = useSim((x) => x.slotOn)
  const note = useRef<HTMLDivElement>(null)
  const [noteH, setNoteH] = useState(0)
  useLayoutEffect(() => {
    const el = note.current
    if (!el) return setNoteH(0)
    const fit = () => setNoteH(el.offsetHeight)
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [full])
  const NOTE_BOTTOM = 90.06
  return (
    <>
      <CommentList
        style={{ left: 16, right: 16, top: 388 * K + VP, bottom: full ? NOTE_BOTTOM + noteH + 8.19 : 64 * K, transform: lift }}
        className={cn(KB_MOVE, kb && 'z-11')}
      />
      {full && (
        <Alert ref={note} role="status" className="absolute inset-x-4 z-6 w-auto" style={{ bottom: NOTE_BOTTOM }} data-testid="full-note">
          <Info />
          <AlertTitle className="text-base leading-[22px]">{tr(lang, 'stageFullHint')}</AlertTitle>
          {p2 && (
            <div className="col-start-2 pt-[8.19px]">
              <Button variant="outline" size="sm" className="text-muted-foreground" aria-pressed={slotOn} onClick={a.slotNotify} data-testid="slot-notify">
                {slotOn ? <Check data-icon="inline-start" /> : <Bell data-icon="inline-start" />}
                {tr(lang, slotOn ? 'slotNotifyOn' : 'slotNotify')}
              </Button>
            </div>
          )}
        </Alert>
      )}
    </>
  )
}
