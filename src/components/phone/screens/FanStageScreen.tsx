'use client'
// Fan đang trên sân khấu (scrFanStage của v2.29, D5, D6, D13): bố cục như màn nghệ sĩ đang phát.
// Nút 退出 ở chỗ nút kết thúc (hỏi xác nhận), nhãn ● ステージ参加中 ở chỗ giờ phát, camera và mic góc phải.
// Khác nghệ sĩ: không kết thúc cả buổi, không 参加者, không công cụ kiểm duyệt; fan vẫn bình luận được.
import { LogOut } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { tr } from '@/i18n/app'
import { liveActions } from '@/lib/sim/actions'
import { fanActions } from '@/lib/sim/fan'
import { usePhoneEnv, useSim, useSimApi } from '@/lib/sim/context'
import { cn } from '@/lib/utils'
import { kbHeight } from '@/components/device/Keyboard'
import { CommentInput, KB_MOVE } from '../live/CommentInput'
import { CommentList } from '../live/CommentList'
import { K, VP } from '../live/geometry'
import { GlassButton } from '../parts/GlassButton'
import { ShareIcon } from '../parts/icons'
import { CtrlButtons, LiveBadge, Stage, StageChip, Viewers } from './LiveScreen'

export function FanStageScreen() {
  const { lang, land } = usePhoneEnv()
  const api = useSimApi()
  const a = fanActions(api, lang)
  const ctrl = liveActions(api, lang)
  const p2 = useSim((x) => x.p2)
  const kb = useSim((x) => x.kb)
  const lift = kb ? `translateY(${-kbHeight(land)}px)` : undefined
  const badge = <LiveBadge text={tr(lang, 'onStageChip')} />
  const share = p2 && (
    <GlassButton aria-label={tr(lang, 'share')} onClick={a.share} data-testid="share-btn">
      <ShareIcon />
    </GlassButton>
  )

  if (land)
    return (
      <div className="dark absolute inset-0 bg-background text-foreground" data-testid="screen-fanStage">
        <div
          aria-hidden
          className="absolute top-[10.92px] right-[10.92px] bottom-[10.92px] z-4 w-[267.46px] rounded-[14px] bg-white/6 shadow-[inset_0_0_0_1px_rgb(255_255_255/.06)]"
          data-testid="lpanel"
        />
        <div className="absolute top-[10.92px] left-[10.92px] z-6 flex h-[43.67px] max-w-[341.15px] items-center gap-[8.19px]" data-testid="ltop">
          {badge}
        </div>
        <div className="absolute top-[10.92px] right-[292.02px] z-6 flex h-[43.67px] items-center gap-[8.19px]" data-testid="ltopr">
          <CtrlButtons a={ctrl} />
          <GlassButton aria-label={tr(lang, 'leaveStage')} onClick={a.leave} data-testid="leave">
            <LogOut />
          </GlassButton>
        </div>
        <Stage onTile={a.tile} />
        <CommentList
          style={{ right: 21.83, width: 245.63, top: 21.83, bottom: 58 * K, transform: lift }}
          className={cn(KB_MOVE, 'z-5', kb && 'z-11')}
        />
        <CommentInput extra={share} />
      </div>
    )

  return (
    <div className="dark absolute inset-0 bg-background text-foreground" data-testid="screen-fanStage">
      <div className="absolute inset-x-4 z-6 flex items-center gap-[5.46px]" style={{ top: 62.75 }}>
        <Button variant="destructive" className="rounded-full" aria-label={tr(lang, 'leaveStage')} onClick={a.leave} data-testid="leave">
          {tr(lang, 'leaveShort')}
        </Button>
        {badge}
        <span className="flex-1" />
        <CtrlButtons a={ctrl} />
      </div>
      <div className="absolute inset-x-4 z-6 flex items-center gap-[8.19px]" style={{ top: 72 * K + VP }}>
        <StageChip />
        <Viewers />
      </div>
      <Stage onTile={a.tile} />
      <CommentList
        style={{ left: 16, right: 16, top: 398 * K + VP, bottom: 64 * K, transform: lift }}
        className={cn(KB_MOVE, kb && 'z-11')}
      />
      <CommentInput extra={share} />
    </div>
  )
}
