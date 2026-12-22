'use client'
// Màn live của nghệ sĩ (scrLive của v2.29), chiều dọc.
// Số đo theo v2.29: thanh trên top 62.75; chip top 114.6; sân khấu từ 161, cao 395.7; bình luận từ 567.6 đến cách đáy 87.3; ô nhập đáy cao 84.6.
import { ChevronUp, Eye, ImagePlus, Mic, MicOff, RefreshCcw, Repeat, Signal, Users, Video, VideoOff, X } from 'lucide-react'
import { Alert, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { tr, type AppKey } from '@/i18n/app'
import { liveActions } from '@/lib/sim/actions'
import { usePhoneEnv, useSim, useSimApi } from '@/lib/sim/context'
import { micLocked, myShare } from '@/lib/sim/types'
import { fmt, num } from '@/lib/format'
import { cn } from '@/lib/utils'
import { kbHeight } from '@/components/device/Keyboard'
import { CommentInput, KB_MOVE } from '../live/CommentInput'
import { CommentList } from '../live/CommentList'
import { focusPlace, K, place, STAGE_LAND, STAGE_PORT, VP, type Box } from '../live/geometry'
import { Tile } from '../live/Tile'
import { GLASS, GlassButton } from '../parts/GlassButton'
import { DotsIcon, ShareIcon } from '../parts/icons'

export function LiveScreen() {
  const { lang, land } = usePhoneEnv()
  const t = (k: AppKey, ...v: (string | number)[]) => tr(lang, k, ...v)
  const a = liveActions(useSimApi(), lang)
  const p2 = useSim((x) => x.p2)
  // v3.06: đang phát video chờ vẫn là màn live bình thường (bình luận, ô nhập); viên ふた絵 cạnh ô nhập để chuyển sang camera.
  // Phương án B của /compare/standby-golive (?opt=B): không có viên, chip trên cùng và nút camera để chuyển.
  const coverMode = useSim((x) => x.mode === 'cover')
  const opt = useSim((x) => x.opt)
  const kb = useSim((x) => x.kb)
  const selfWeak = useSim((x) => x.selfWeak)
  const kbh = kbHeight(land)
  const lift = kb ? `translateY(${-kbh}px)` : undefined

  const reqN = useSim((x) => (x.prop === 'req' && x.requestsOpen ? x.requests.length : 0))
  const media = !coverMode ? <MediaButton a={a} /> : opt === 'B' ? null : <CoverPill onOpen={a.coverMenu} />
  const share = p2 && (
    <GlassButton aria-label={t('share')}>
      <ShareIcon />
    </GlassButton>
  )
  const parts = p2 && (
    <GlassButton aria-label={reqN ? `${t('participants')} ${t('tabReq')} ${reqN}` : t('participants')} onClick={a.parts} data-testid="parts-btn">
      <Users />
      {/* P7: số yêu cầu lên sân khấu đang chờ. */}
      {reqN > 0 && (
        <Badge aria-hidden className="pointer-events-none absolute -top-[4.5px] -right-[4.4px]" data-testid="req-badge">
          {reqN}
        </Badge>
      )}
    </GlassButton>
  )
  const kbScrim = kb && (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 z-9 bg-linear-to-b from-transparent via-black/88 via-38% to-black/94"
      style={{ bottom: kbh, height: land ? 272.92 : 354.79 }}
      data-testid="kb-scrim"
    />
  )

  // Màn ngang (landShell của v2.29): thanh trên chia hai cụm, sân khấu bên trái, cột bình luận và ô nhập bên phải.
  if (land)
    return (
      <div className="dark absolute inset-0 bg-background text-foreground" data-testid="screen-live">
        <div
          aria-hidden
          className="absolute top-[10.92px] right-[10.92px] bottom-[10.92px] z-4 w-[267.46px] rounded-[14px] bg-white/6 shadow-[inset_0_0_0_1px_rgb(255_255_255/.06)]"
          data-testid="lpanel"
        />
        <div className="absolute top-[10.92px] left-[10.92px] z-6 flex h-[43.67px] max-w-[341.15px] items-center gap-[8.19px]" data-testid="ltop">
          <EndButton onClick={a.end} />
          <LiveBadge />
          <Viewers />
          <StageChip onOpen={a.parts} />
        </div>
        <div className="absolute top-[10.92px] right-[292.02px] z-6 flex h-[43.67px] items-center gap-[8.19px]" data-testid="ltopr">
          <CtrlButtons a={a} />
          {parts}
        </div>
        <Stage onTile={a.tile} onMore={a.tileMenu} />
        {kbScrim}
        <CommentList
          style={{
            right: 21.83,
            width: 245.63,
            top: 21.83,
            bottom: 58 * K,
            transform: lift,
          }}
          className={cn(KB_MOVE, 'z-5', kb && 'z-11')}
          onComment={a.cmenu}
          onPinned={a.pinBar}
        />
        <CommentInput
          extra={
            <>
              {media}
              {share}
            </>
          }
        />
      </div>
    )

  return (
    <div className="dark absolute inset-0 bg-background text-foreground" data-testid="screen-live">
      <div className="absolute inset-x-4 z-6 flex items-center gap-[8.19px]" style={{ top: 62.75 }}>
        <EndButton onClick={a.end} />
        <LiveBadge />
        <span className="flex-1" />
        <CtrlButtons a={a} />
      </div>
      <div className="absolute inset-x-4 z-6 flex items-center gap-[8.19px]" style={{ top: 114.6 }}>
        <StageChip onOpen={a.parts} />
        <Viewers />
        {coverMode && opt === 'B' && <CoverChip />}
      </div>
      <Stage onTile={a.tile} onMore={a.tileMenu} />
      {selfWeak && (
        // E6: mạng của mình yếu, báo hạ chất lượng; bình luận lùi xuống dưới thông báo.
        <Alert className="absolute inset-x-4 z-6 w-auto" style={{ top: 396 * K + VP }} role="status" data-testid="self-weak">
          <Signal />
          <AlertTitle className="text-base leading-[22px]">{t('selfWeak')}</AlertTitle>
        </Alert>
      )}
      {kbScrim}
      <CommentList
        style={{
          left: 16,
          right: 16,
          top: (selfWeak ? 440 : 398) * K + VP,
          bottom: 64 * K,
          transform: lift,
        }}
        className={cn(KB_MOVE, kb && 'z-11')}
        onComment={a.cmenu}
        onPinned={a.pinBar}
      />
      <CommentInput
        pin
        extra={
          <>
            {media}
            {share}
            {parts}
          </>
        }
      />
    </div>
  )
}

/** Sân khấu: lưới ô vuông, hoặc chế độ phóng to (ô lớn và dải ô nhỏ cuộn ngang). */
export function Stage({
  cover = false,
  box,
  self = true,
  onTile,
  onMore,
}: {
  cover?: boolean
  /** Vùng sân khấu (hệ 288); mặc định vùng của màn live. */
  box?: Box
  /** false: màn xem, không có ô của mình. */
  self?: boolean
  onTile: (id: string) => void
  onMore?: (id: string) => void
}) {
  const { lang, land } = usePhoneEnv()
  const all = useSim((x) => x.hosts)
  const hosts = self ? all : all.filter((h) => !h.self)
  const focus = useSim((x) => x.focus)
  const area = box ?? (land ? STAGE_LAND : STAGE_PORT(cover))
  // E1: rớt mạng tạm thì lưới xám và mờ (netDim của v2.29).
  const dim = useSim((x) => x.net === 'temp')
  const style = dim ? { filter: 'grayscale(1)', opacity: 0.4 } : undefined
  const f = focus ? focusPlace(hosts, area, focus, land) : null
  if (!f)
    return (
      <div data-testid="stage" data-dim={dim || undefined} style={style}>
        {place(hosts, area, land).map((x) => (
          <Tile key={x.h.id} {...x} onTap={() => onTile(x.h.id)} />
        ))}
      </div>
    )
  const more = f.main.h.guest && onMore ? (
    <GlassButton
      aria-label="menu"
      className="absolute right-[8.19px] bottom-[8.19px]"
      onClick={(e) => {
        e.stopPropagation()
        onMore?.(f.main.h.id)
      }}
      data-testid="tile-more"
    >
      <DotsIcon />
    </GlassButton>
  ) : undefined
  return (
    <div data-testid="stage" data-focus={focus} data-dim={dim || undefined} style={style}>
      <Tile {...f.main} onTap={() => onTile(f.main.h.id)} more={more} />
      <div
        role="listbox"
        aria-label={tr(lang, 'stripLbl', hosts.length)}
        className={cn(
          'absolute z-4',
          f.vertical
            ? '[mask-image:linear-gradient(180deg,transparent,#000_13.65px,#000_calc(100%-24.56px),transparent)]'
            : '[mask-image:linear-gradient(90deg,transparent,#000_13.65px,#000_calc(100%-24.56px),transparent)]',
        )}
        style={{
          left: f.strip.x,
          top: f.strip.y,
          width: f.strip.w,
          height: f.strip.h,
        }}
        data-testid="strip"
      >
        <div
          className={cn(
            'flex h-full gap-[8.19px] overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
            f.vertical
              ? 'snap-y snap-proximity flex-col overflow-x-hidden overflow-y-auto py-[13.65px]'
              : 'snap-x snap-proximity overflow-x-auto overflow-y-hidden px-[13.65px]',
          )}
        >
          {hosts.map((h) => (
            <Tile key={h.id} h={h} w288={48} strip={{ on: h.id === focus }} onTap={() => onTile(h.id)} />
          ))}
        </div>
      </div>
    </div>
  )
}

/** Nút chọn ảnh/video; khi mình đang chia sẻ thành viên kính mờ ■ 00:20 ⌃ mở menu 変更 / 共有を停止 (v2.25). */
/** v3.06: viên ふた絵 cạnh ô bình luận (cùng kiểu viên chia sẻ v2.25), mở menu chuyển sang camera. */
function CoverPill({ onOpen }: { onOpen: () => void }) {
  const { lang, land } = usePhoneEnv()
  const d = useSim((x) => fmt(x.now - x.coverStart))
  const unify = useSim((x) => x.opt === 'M1' || x.opt === 'M2')
  const coverC = useSim((x) => x.coverC)
  if (unify) return <ContentPill thumb={coverC} time={d} label={tr(lang, 'coverOn')} onOpen={onOpen} testId="cover-pill" />
  // Màn ngang: hàng ô nhập chỉ rộng 251 pt, viên có thời gian ép ô nhập (phase 2 còn nút chia sẻ): dùng nút tròn, thời gian xem trong menu.
  if (land)
    return (
      <GlassButton aria-label={tr(lang, 'coverLive')} onClick={onOpen} data-testid="cover-pill">
        <Repeat />
      </GlassButton>
    )
  return (
    <Button
      variant="outline"
      className={cn('h-11 shrink-0 gap-2 rounded-full pr-[10px] pl-[14px] text-sm font-semibold tabular-nums', GLASS, '[&_svg]:size-4!')}
      aria-label={tr(lang, 'coverLive')}
      onClick={onOpen}
      data-testid="cover-pill"
    >
      <Repeat />
      <span>{d}</span>
      <ChevronUp />
    </Button>
  )
}

/**
 * Trang so sánh media-controls (opt M1, M2): một viên chung cho ふた絵 và chia sẻ ảnh/video.
 * Ảnh nhỏ của nội dung đang phát (tròn 24, cách mép ngoài 10 = viền 1 + đệm 9: góc đồng tâm với viên cao 44) + thời gian + ⌃.
 * Màn ngang (hàng ô nhập hẹp): cả hai thành nút tròn 44 chỉ có ảnh nhỏ, thời gian xem trong menu.
 */
function ContentPill({ thumb, time, label, onOpen, testId }: { thumb: string; time: string; label: string; onOpen: () => void; testId: string }) {
  const { land } = usePhoneEnv()
  const img = (
    <span
      aria-hidden
      className="ph-fill block size-6 shrink-0 rounded-full bg-black bg-cover! ring-1 ring-white/40"
      style={{ backgroundImage: `url(/assets/${thumb}.webp)` }}
      data-testid="pill-thumb"
    />
  )
  if (land)
    return (
      <GlassButton aria-label={label} onClick={onOpen} data-testid={testId}>
        {img}
      </GlassButton>
    )
  return (
    <Button
      variant="outline"
      className={cn('h-11 shrink-0 gap-2 rounded-full pr-[10px] pl-[9px] text-sm font-semibold tabular-nums', GLASS, '[&_svg]:size-4!')}
      aria-label={label}
      onClick={onOpen}
      data-testid={testId}
    >
      {img}
      <span>{time}</span>
      <ChevronUp />
    </Button>
  )
}

function MediaButton({ a }: { a: ReturnType<typeof liveActions> }) {
  const { lang } = usePhoneEnv()
  const mine = useSim((x) => myShare(x))
  const d = useSim((x) => (x.share ? fmt(x.now - x.share.start) : ''))
  const unify = useSim((x) => x.opt === 'M1' || x.opt === 'M2')
  if (mine && unify)
    return (
      <ContentPill thumb={mine.c} time={d} label={tr(lang, mine.kind === 'video' ? 'sharingVideo' : 'sharingPhoto')} onOpen={a.shareMenu} testId="share-pill" />
    )
  if (!mine)
    return (
      <GlassButton aria-label={tr(lang, 'mediaBtn')} onClick={a.mediaPick} data-testid="media-btn">
        <ImagePlus />
      </GlassButton>
    )
  return (
    <Button
      variant="outline"
      className={cn('h-11 shrink-0 gap-2 rounded-full pr-[10px] pl-[14px] text-sm font-semibold tabular-nums', GLASS, '[&_svg]:size-4!')}
      aria-label={tr(lang, mine.kind === 'video' ? 'sharingVideo' : 'sharingPhoto')}
      onClick={a.shareMenu}
      data-testid="share-pill"
    >
      <i aria-hidden className="block size-[10px] flex-none rounded-[2px]" style={{ background: 'oklch(0.637 0.237 25.331)' }} />
      <span>{d}</span>
      <ChevronUp />
    </Button>
  )
}

/** Nút X kết thúc phát (v2.14): kính mờ, vẫn hỏi xác nhận. */
export function EndButton({ onClick }: { onClick: () => void }) {
  const { lang } = usePhoneEnv()
  return (
    <GlassButton aria-label={tr(lang, 'endConfirm')} data-testid="end" onClick={onClick}>
      <X />
    </GlassButton>
  )
}

/** Nhãn LIVE kính mờ chấm đỏ (phase 2: đồng hồ; plain: fan xem luôn ghi LIVE; text: chữ riêng như ステージ参加中). */
export function LiveBadge({ plain, text }: { plain?: boolean; text?: string } = {}) {
  return (
    <span
      className="inline-flex h-5 shrink-0 items-center gap-1.5 rounded-full border border-white/22 bg-black/40 px-2 text-xs font-semibold tracking-[.02em] text-white tabular-nums backdrop-blur-[16px]"
      data-testid="live-badge"
    >
      <i aria-hidden className="block size-[8.19px] rounded-full" style={{ background: 'oklch(0.637 0.237 25.331)' }} />
      {text ?? (plain ? 'LIVE' : <LiveTimer />)}
    </span>
  )
}

/** Đổi camera, camera, mic (ctrlBtns của v2.29). */
export function CtrlButtons({ a }: { a: ReturnType<typeof liveActions> }) {
  const { lang } = usePhoneEnv()
  const cam = useSim((x) => x.cam)
  const mic = useSim((x) => x.mic)
  const locked = useSim(micLocked)
  // Phương án B: đang phát video chờ thì nút camera là nút chuyển sang camera (icon camera tắt).
  const coverB = useSim((x) => x.opt === 'B' && x.mode === 'cover' && x.screen === 'live')
  const t = (k: AppKey) => tr(lang, k)
  return (
    <>
      <GlassButton aria-label={t('flip')} className={cn(!cam && 'opacity-50')} aria-disabled={!cam || undefined} onClick={a.flip}>
        <RefreshCcw />
      </GlassButton>
      <GlassButton aria-label={coverB ? t('toCameraItem') : t('camera')} aria-pressed={coverB ? false : cam} onClick={a.cam} data-testid={coverB ? 'cam-switch' : undefined}>
        {cam && !coverB ? <Video /> : <VideoOff />}
      </GlassButton>
      {locked ? (
        // Video có tiếng đang chia sẻ: mic khoá tắt, bấm thì báo lý do (v2.29).
        <GlassButton aria-label={t('micLockedT')} aria-disabled className="opacity-50" onClick={a.micLocked} data-testid="mic-locked">
          <MicOff />
        </GlassButton>
      ) : (
        <GlassButton aria-label={t('mic')} aria-pressed={mic} onClick={a.mic}>
          {mic ? <Mic /> : <MicOff />}
        </GlassButton>
      )}
    </>
  )
}

export function StageChip({ onOpen }: { onOpen?: () => void }) {
  const { lang } = usePhoneEnv()
  const n = useSim((x) => x.hosts.length)
  const p2 = useSim((x) => x.p2)
  // Phase 2: chip mở bảng 参加者 (v2.29); hình 20 pt, vùng bấm 44 pt vô hình dịch xuống 5 pt để không lấn nút phía trên.
  if (p2 && onOpen)
    return (
      <button
        type="button"
        className="relative h-5 shrink-0 rounded-full"
        aria-label={`${tr(lang, 'participants')} ${n}/12`}
        onClick={onOpen}
        data-testid="stage-chip"
        data-hit="chip"
      >
        <span aria-hidden className="absolute inset-x-0 -top-[7px] h-11" />
        <Badge variant="secondary">
          <Users data-icon="inline-start" />
          {n}/12
        </Badge>
      </button>
    )
  return (
    <Badge variant="secondary" className="shrink-0" aria-label={`${tr(lang, 'stage')} ${n}/12`} data-testid="stage-chip">
      <Users data-icon="inline-start" />
      {n}/12
    </Badge>
  )
}

export function Viewers() {
  const viewers = useSim((s) => s.viewers)
  return (
    <Badge variant="secondary" className="shrink-0" data-testid="viewers">
      <Eye data-icon="inline-start" />
      <span>{num(viewers)}</span>
    </Badge>
  )
}

/** Phase 2: đồng hồ phiên live thay chữ LIVE (phase 1 không đếm giờ, cần BE). */
export function LiveTimer() {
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
