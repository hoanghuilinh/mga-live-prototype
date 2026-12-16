'use client'
// Màn xem của fan (scrFanWatch của v2.29): hình ghép do máy chủ dựng (không bấm ô, không tên trên ô), bình luận, ô nhập.
// Dọc: lưới đều như màn nghệ sĩ. Ngang: người nổi bật 60% và lưới nhỏ bên phải (composite).
// Phase 2: hàng tên người phát (P13), nút chia sẻ (P22). Đề xuất: thả tim (P24), avatar bình luận (P26), nội dung chia sẻ to (P11).
import { useState } from 'react'
import { Hand, Heart, Image as ImageIcon, LoaderCircle, Users, VolumeOff } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { displayName, tr, type AppKey } from '@/i18n/app'
import { fanActions } from '@/lib/sim/fan'
import { usePhoneEnv, useSim, useSimApi } from '@/lib/sim/context'
import { cn } from '@/lib/utils'
import { kbHeight } from '@/components/device/Keyboard'
import { CommentInput, KB_MOVE } from '../live/CommentInput'
import { CommentList } from '../live/CommentList'
import { composite, K, LAND_INSET, place, VP, type Box } from '../live/geometry'
import { geometry } from '@/components/device/geometry'
import { Tile } from '../live/Tile'
import { WaitHero } from '../live/WaitHero'
import { GlassButton } from '../parts/GlassButton'
import { BackIcon, ShareIcon } from '../parts/icons'
import { LiveBadge, Viewers } from './LiveScreen'
import { FanEmpty, FanJoining } from './FanWait'

/** Vùng hình ghép (hệ 288): phase 1 từ ngay dưới thanh trên; phase 2 chừa hàng tên. */
const BOX_P1: Box = { x: 11.725, y: 72, w: 264.55, h: 318 }
const BOX_P2: Box = { x: 11.725, y: 100, w: 264.55, h: 290 }
/** Màn ngang: vùng hình ghép bên trái. */
const BOX_LAND: Box = { x: 8, y: 46, w: 400, h: 225 }
/** P11: nội dung chia sẻ ở ô lớn, người phát ở dải nhỏ bên dưới. */
const FEAT: Box = { x: 11.725, y: 100, w: 264.55, h: 232 }

const pt = (a: Box, land: boolean): Box => ({ x: a.x * K, y: a.y * K + (land ? 0 : VP), w: a.w * K, h: a.h * K })

export function FanWatchScreen() {
  const { lang, land } = usePhoneEnv()
  const t = (k: AppKey) => tr(lang, k)
  const api = useSimApi()
  const a = fanActions(api, lang)
  const p2 = useSim((x) => x.p2)
  const n = useSim((x) => x.hosts.length)
  const kb = useSim((x) => x.kb)
  const joining = useSim((x) => x.joining)
  const react = useSim((x) => x.react)
  const [hearts, setHearts] = useState<{ id: number; dx: number }[]>([])
  const report = useSim((x) => x.prop === 'fanReport')
  const req = useSim((x) => x.prop === 'req' && x.requestsOpen)
  const ended = useSim((x) => x.linkEnded)

  // Ngang và chưa ai phát (P23): khung ngang như v2.29 (landShell với composite rỗng): nút quay lại, ảnh chờ OFF AIR, cột phải trống.
  if (!n && land && !ended)
    return (
      <div className="dark absolute inset-0 bg-background text-foreground" data-testid="screen-fanWatch" data-empty="wait">
        <div
          aria-hidden
          className="absolute top-[10.92px] right-[10.92px] bottom-[10.92px] z-4 w-[267.46px] rounded-[14px] bg-white/6 shadow-[inset_0_0_0_1px_rgb(255_255_255/.06)]"
          data-testid="lpanel"
        />
        <div className="absolute top-[10.92px] left-[10.92px] z-6 flex h-[43.67px] items-center" data-testid="ltop">
          <GlassButton aria-label={t('closeL')} onClick={a.toList} data-testid="fan-back">
            <BackIcon />
          </GlassButton>
        </div>
        <WaitHero full={false} box={pt(BOX_LAND, true)} square />
      </div>
    )
  if (!n) return <FanEmpty />
  if (joining && !land) return <FanJoining />

  const lift = kb ? `translateY(${-kbHeight(land)}px)` : undefined
  // Bàn phím mở: lớp tối phía trên bàn phím để bình luận đọc được trên video (như màn live, v2.29 D17).
  const kbScrim = kb && (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 z-9 bg-linear-to-b from-transparent via-black/88 via-38% to-black/94"
      style={{ bottom: kbHeight(land), height: land ? 272.92 : 354.79 }}
      data-testid="kb-scrim"
    />
  )
  const heart = react && (
    <GlassButton
      aria-label={t('likeL')}
      onClick={() => {
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
        const id = Date.now() + Math.random()
        setHearts((h) => [...h, { id, dx: Math.random() * 49 - 24.5 }])
        setTimeout(() => setHearts((h) => h.filter((x) => x.id !== id)), 1700)
      }}
      data-testid="heart"
    >
      <Heart />
    </GlassButton>
  )
  const share = p2 && (
    <GlassButton aria-label={t('share')} onClick={a.share} data-testid="share-btn">
      <ShareIcon />
    </GlassButton>
  )
  const extra = (
    <>
      {heart}
      {share}
    </>
  )
  const top = (
    <>
      <GlassButton aria-label={t('closeL')} onClick={a.toList} data-testid="fan-back">
        <BackIcon />
      </GlassButton>
      <LiveBadge plain />
      <Viewers />
    </>
  )
  const flying = hearts.map((h) => (
    <Heart
      key={h.id}
      aria-hidden
      className="pointer-events-none absolute z-30 fill-current text-destructive motion-safe:animate-[heart-up_1.6s_cubic-bezier(.2,0,0,1)_forwards]"
      style={{ right: land ? 68 : 44, bottom: land ? 63 : 87.33, width: 30, height: 30, ['--dx' as string]: `${h.dx}px` }}
      data-testid="flying-heart"
    />
  ))

  if (land)
    return (
      <div className="dark absolute inset-0 bg-background text-foreground" data-testid="screen-fanWatch">
        <div
          aria-hidden
          className="absolute top-[10.92px] right-[10.92px] bottom-[10.92px] z-4 w-[267.46px] rounded-[14px] bg-white/6 shadow-[inset_0_0_0_1px_rgb(255_255_255/.06)]"
          data-testid="lpanel"
        />
        <div className="absolute top-[10.92px] left-[10.92px] z-6 flex h-[43.67px] max-w-[341.15px] items-center gap-[8.19px]" data-testid="ltop">
          {top}
        </div>
        <Composite box={pt(BOX_LAND, true)} />
        <CommentList
          style={{ right: 21.83, width: 245.63, top: 21.83, bottom: (req ? 102 : 58) * K, transform: lift }}
          className={cn(KB_MOVE, 'z-5', kb && 'z-11')}
          onScrollUp={a.cmPause}
          onComment={report ? a.cmenu : undefined}
        />
        {req && (
          <div className="absolute z-6 w-[251.08px]" style={{ right: 19.1, bottom: 76.42 }}>
            <ReqButton />
          </div>
        )}
        {kbScrim}
        <CommentInput extra={extra} />
        {flying}
      </div>
    )

  return (
    <div className="dark absolute inset-0 bg-background text-foreground" data-testid="screen-fanWatch">
      <div className="absolute inset-x-4 z-6 flex items-center gap-[8.19px]" style={{ top: 62.75 }}>
        {top}
      </div>
      {p2 && <OnRow />}
      <Composite box={pt(p2 ? BOX_P2 : BOX_P1, false)} />
      <CommentList
        style={{ left: 16, right: 16, top: 398 * K + VP, bottom: (req ? 112 : 64) * K, transform: lift }}
        className={cn(KB_MOVE, kb && 'z-11')}
        onScrollUp={a.cmPause}
        onComment={report ? a.cmenu : undefined}
      />
      {req && (
        <div className="absolute inset-x-4 z-6" style={{ bottom: 64 * K }}>
          <ReqButton />
        </div>
      )}
      <NewPill onResume={a.cmResume} bottom={(req ? 118 : 70) * K} />
      {kbScrim}
      <CommentInput extra={extra} />
      {flying}
    </div>
  )
}

/**
 * P8 đến P10: xin lên sân khấu khi nghệ sĩ đang nhận yêu cầu. Đang chờ: “リクエスト中… 取り消す” (bấm để huỷ);
 * sân khấu đủ 12 người: nút khoá ghi lý do để fan không chờ vô ích.
 */
function ReqButton() {
  const { lang } = usePhoneEnv()
  const a = fanActions(useSimApi(), lang)
  const full = useSim((x) => x.hosts.length >= 12)
  const on = useSim((x) => x.fanReq)
  if (full && !on)
    return (
      <Button variant="outline" className="w-full" disabled data-testid="req-btn">
        <Users data-icon="inline-start" />
        {tr(lang, 'reqFull')}
      </Button>
    )
  return (
    <Button variant="outline" className="w-full" onClick={a.request} data-testid="req-btn" data-on={on || undefined}>
      {on ? <LoaderCircle data-icon="inline-start" className="animate-spin" /> : <Hand data-icon="inline-start" />}
      {tr(lang, on ? 'requested' : 'reqJoin')}
      {on && <u className="ml-1 font-normal">{tr(lang, 'withdraw')}</u>}
    </Button>
  )
}

/** Mép trái cột bình luận màn ngang (tính từ mép vùng phát), chừa 2 pt: lưới nhỏ không được vượt qua. */
function landGridRight(dev: 'ios' | 'android') {
  const g = geometry(dev, 'land')
  return (g.w * g.s - LAND_INSET[dev] - 10.92 - 267.46 - 2) / K
}

/** Hình ghép: lưới tĩnh (dọc) hoặc người nổi bật và lưới nhỏ (ngang); P11 nội dung chia sẻ ở ô lớn; D12 lớp 読み込み中…. */

function Composite({ box }: { box: Box }) {
  const { lang, land, dev } = usePhoneEnv()
  const hosts = useSim((x) => x.hosts)
  const feat = useSim((x) => (x.share?.feat ? x.share : null))
  const buffering = useSim((x) => x.buffering)
  const g288 = { x: box.x / K, y: (box.y - (land ? 0 : VP)) / K, w: box.w / K, h: box.h / K }
  let body: React.ReactNode
  if (feat) {
    const mb = land ? box : pt(FEAT, false)
    body = (
      <>
        <MediaBox box={mb} />
        {!land && (
          <div className="absolute z-4 flex gap-[8.19px] px-[13.65px]" style={{ left: 16, top: 338 * K + VP, width: 361, height: 52 * K }} data-testid="strip">
            {hosts.map((h) => (
              <Tile key={h.id} h={h} w288={48} strip={{ on: false }} still />
            ))}
          </div>
        )}
      </>
    )
  } else {
    const tiles = land ? composite(hosts, g288, landGridRight(dev)) : place(hosts, g288)
    body = tiles.map((x) => <Tile key={x.h.id} {...x} still square={land} />)
  }
  return (
    <div className="pointer-events-none" aria-label={tr(lang, 'compL')} role="group" data-testid="stage">
      {body}
      {buffering && (
        <div
          role="status"
          className="absolute z-5 grid place-items-center content-center gap-[8.19px] bg-black/35 text-base font-semibold text-white"
          style={{ left: box.x, top: box.y, width: box.w, height: box.h }}
          data-testid="buffering"
        >
          <LoaderCircle aria-hidden className="size-[35.5px] animate-spin" />
          <span>{tr(lang, 'buffering')}</span>
        </div>
      )}
    </div>
  )
}

/** P11: nội dung chia sẻ trong ô lớn, hiện trọn (contain), nhãn “… さんが共有中”. */
function MediaBox({ box }: { box: Box }) {
  const { lang } = usePhoneEnv()
  const sh = useSim((x) => x.share)
  if (!sh) return null
  return (
    <div
      className="absolute z-3 overflow-hidden rounded-[14px] bg-black"
      style={{ left: box.x, top: box.y, width: box.w, height: box.h }}
      data-testid="media-box"
    >
      {sh.kind === 'video' ? (
        <video className="absolute inset-0 size-full object-contain" src="/assets/cover.mp4" muted loop autoPlay={sh.playing} playsInline aria-hidden />
      ) : (
        <div aria-hidden className="absolute inset-0 bg-contain bg-center bg-no-repeat" style={{ backgroundImage: `url(/assets/${sh.c}.webp)` }} />
      )}
      <Badge variant="secondary" className="absolute top-[10.92px] left-[10.92px]">
        <ImageIcon data-icon="inline-start" />
        {tr(lang, 'sharingBy', sh.by)}
        {sh.kind === 'video' && !sh.audio && <VolumeOff data-icon="inline-end" />}
      </Badge>
    </div>
  )
}

/** Phase 2: hàng tên người phát (onrow của v2.29): avatar 24,6 và tên; khách là chấm xám; người đang chia sẻ có nhãn 共有中. */
function OnRow() {
  const { lang } = usePhoneEnv()
  const hosts = useSim((x) => x.hosts)
  const by = useSim((x) => (x.share && !x.share.feat ? x.share.by : null))
  return (
    <div
      className="absolute inset-x-4 z-5 flex h-[32.75px] items-center gap-[13.65px] overflow-x-auto text-sm font-semibold whitespace-nowrap text-white [mask-image:linear-gradient(90deg,#000_calc(100%-32px),transparent)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      style={{ top: 72 * K + VP }}
      data-testid="onrow"
    >
      {hosts.map((h) => (
        <span key={h.id} className="flex flex-none items-center gap-[5.46px]">
          {h.guest ? (
            <i aria-hidden className="mx-[2.73px] block size-[10.92px] rounded-full bg-ring" />
          ) : (
            <i
              aria-hidden
              className="ph-fill block size-[24.56px] rounded-full bg-muted"
              style={{ backgroundImage: `url(/assets/ph-av-${h.name.toLowerCase()}.webp)` }}
            />
          )}
          {displayName(h.name, lang)}
          {by === h.name && (
            <em className="ml-[2.73px] inline-flex h-[23.2px] items-center gap-[4.09px] rounded-full bg-primary px-[8.19px] text-xs font-bold text-primary-foreground not-italic">
              {tr(lang, 'sharingTag')}
            </em>
          )}
        </span>
      ))}
    </div>
  )
}

/** D16: đang đọc bình luận cũ, có bình luận mới: nút 新着コメント n件 (bấm về mới nhất). */
function NewPill({ onResume, bottom }: { onResume: () => void; bottom: number }) {
  const { lang } = usePhoneEnv()
  const cnt = useSim((x) => (x.cmFreeze == null ? 0 : x.comments.filter((c) => c.id > x.cmFreeze! && !c.sys).length))
  if (!cnt) return null
  // Nút của kit có position: relative nên đặt vị trí ở khối bọc (v2.29 đặt thẳng trên nút nên nút trôi ra ngoài màn, y = -71).
  return (
    <div className="absolute inset-x-0 z-7 flex justify-center" style={{ bottom }}>
      <Button variant="secondary" className="rounded-full" onClick={onResume} data-testid="new-pill">
        {tr(lang, 'newCmts', cnt)}
      </Button>
    </div>
  )
}
