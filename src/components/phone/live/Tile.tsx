'use client'
// Ô video của một người phát (tile() và tileInner() của v2.29).
import { Film, Image as ImageIcon, MicOff, Repeat, Signal, VideoOff, Volume2 } from 'lucide-react'
import type { ReactNode } from 'react'
import { displayName, tr } from '@/i18n/app'
import { usePhoneEnv, useSim } from '@/lib/sim/context'
import type { Host } from '@/lib/sim/types'
import { cn } from '@/lib/utils'
import type { Box } from './geometry'

const ICON = { width: 30.02, height: 30.02 }

type TileProps = {
  h: Host
  box?: Box
  w288: number
  onTap?: () => void
  /** Ô nhỏ trong dải của chế độ phóng to (65.5 pt): on là ô đang phóng to. */
  strip?: { on: boolean }
  /** Nút ⋯ góc dưới phải (quản lý khách, chỉ ô đang phóng to). */
  more?: ReactNode
  /** Ô trong hình ghép fan xem (.fangrid của v2.29): không bấm, không tên, không icon mic, không viền đang nói, không nhãn 共有中. */
  still?: boolean
  /** Hình ghép ngang (tileStatic): ô vuông góc. */
  square?: boolean
}

export function Tile({ h, box, w288, onTap, strip, more, still, square }: TileProps) {
  const { lang } = usePhoneEnv()
  const p2 = useSim((s) => s.p2)
  const selfCam = useSim((s) => s.cam)
  const selfMic = useSim((s) => s.mic)
  const front = useSim((s) => s.front)
  const coverLive = useSim((s) => s.mode === 'cover' && s.screen === 'live')
  const coverC = useSim((s) => s.coverC)
  // Trang so sánh media-controls (opt M1, M2): nhãn ふた絵 cùng kiểu nhãn 共有中 (viên xanh, icon, cùng vị trí).
  const unify = useSim((s) => s.opt === 'M1' || s.opt === 'M2')
  const talk = useSim((s) => s.talk === h.id)
  const weak = useSim((s) => !!h.weak || (!!h.self && s.selfWeak))
  // Phase 1 chưa hiện tên người khác (cần BE); chỉ ô của mình ghi あなた.
  const nameOk = !!h.self || p2
  const size = w288 < 110 ? 'sm' : w288 >= 200 ? 'lg' : 'md'
  // Ô hẹp từ 110 pt trở xuống: tên dòng trên, GUEST dòng dưới (@container max-width 110px của v2.29).
  const narrow = !!strip || w288 * (393 / 288) <= 110
  const micOn = h.self ? (coverLive ? true : selfMic) : h.mic

  // Ô đang chia sẻ ảnh/video (shareTile của v2.29): nền mờ, nội dung vừa khung, nhãn 共有中 xanh.
  const share = useSim((s) =>
    s.share && !s.share.feat && !h.guest && (h.self ? s.role === 'artist' && s.share.by === s.me : h.name === s.share.by) ? s.share : null,
  )

  const tagCls = cn(
    'absolute z-3 inline-flex items-center gap-[4.09px] rounded-full bg-primary text-xs leading-[17.4px] font-bold whitespace-nowrap text-primary-foreground [&_svg]:size-[13.65px]',
    size === 'sm' ? 'top-[4.09px] left-[4.09px] h-[20.47px] px-[5.46px]' : 'top-[6.82px] left-[6.82px] h-[24.56px] pr-[9.55px] pl-[8.19px]',
  )

  let kind: 'photo' | 'blk' | 'nick' | 'cover' | 'share' = 'photo'
  let bg: string | undefined
  if (h.cover) {
    kind = 'cover'
    bg = coverC
  } else if (h.nov || h.bg) kind = 'blk'
  else if (!(h.self ? selfCam : h.cam)) kind = 'nick'
  else bg = h.self && !front ? 'ph-rear' : `ph-${h.name.toLowerCase()}`

  let body: ReactNode = null
  if (share) {
    kind = 'share'
    bg = undefined
    const v = share.kind === 'video'
    const snd = v && share.audio
    const name = h.self ? tr(lang, 'you') : nameOk ? displayName(h.name, lang) : ''
    const Ic = v ? Film : ImageIcon
    body = (
      <>
        <div
          aria-hidden
          className="ph-fill absolute -inset-[19.1px] scale-[1.08] blur-[19.1px] brightness-50"
          style={{ backgroundImage: `url(/assets/${share.c}.webp)` }}
        />
        {v ? (
          <video className="absolute inset-0 size-full object-contain" src="/assets/cover.mp4" muted loop autoPlay={share.playing} playsInline aria-hidden />
        ) : (
          <div aria-hidden className="absolute inset-0 bg-contain bg-center bg-no-repeat" style={{ backgroundImage: `url(/assets/${share.c}.webp)` }} />
        )}
        {!still && <span
          className={tagCls}
          data-testid="share-badge"
        >
          <Ic aria-hidden />
          {size !== 'sm' && tr(lang, 'sharingTag')}
        </span>}
        {!still && (name || snd || !micOn) && (
          <Label size={size}>
            {snd ? <Volume2 aria-hidden /> : !micOn && <MicOff aria-hidden />}
            {name}
          </Label>
        )}
      </>
    )
  } else if (h.nov) body = nameOk && !still ? <Label size={size}>{displayName(h.name, lang)}</Label> : <Signal style={ICON} />
  else if (h.bg)
    body = (
      <>
        <VideoOff style={ICON} />
        {nameOk && !still && <Label size={size}>{displayName(h.name, lang)}</Label>}
      </>
    )
  else {
    if (kind === 'nick') body = p2 ? <span className="text-lg">{displayName(h.name, lang)}</span> : <VideoOff style={ICON} />
    const name = kind === 'nick' && p2 ? '' : h.self ? tr(lang, 'you') : nameOk ? displayName(h.name, lang) : ''
    if (!still && (name || h.guest || !micOn))
      body = (
        <>
          {body}
          <Label size={size} grid={!!(name && h.guest) && narrow}>
            {!micOn && <MicOff aria-hidden />}
            {name && h.guest ? (
              narrow ? (
                <>
                  <em className="min-w-0 truncate not-italic">{name}</em>
                  <em className="col-span-full flex-none text-xs leading-4 tracking-[.04em] not-italic">GUEST</em>
                </>
              ) : (
                // Ô rộng hơn 110 pt: một dòng “あなた · GUEST” (v2.13).
                <>
                  <em className="min-w-0 truncate not-italic">{name}</em>
                  <em className="flex-none not-italic">
                    <i aria-hidden className="not-italic">· </i>GUEST
                  </em>
                </>
              )
            ) : (
              name || (h.guest ? 'GUEST' : null)
            )}
          </Label>
        </>
      )
  }

  const label =
    (h.self ? tr(lang, 'you') : nameOk ? displayName(h.name, lang) : tr(lang, 'hostTile')) + (h.guest ? ' GUEST' : '') + (micOn ? '' : '、' + tr(lang, 'micOff'))
  const speaking = talk && micOn && !still
  return (
    <div
      role={strip ? 'option' : onTap ? 'button' : 'img'}
      aria-selected={strip ? strip.on : undefined}
      tabIndex={onTap ? 0 : undefined}
      onClick={onTap}
      onKeyDown={
        onTap &&
        ((e) => {
          if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault()
            onTap()
          }
        })
      }
      aria-label={label}
      data-tile={strip ? 's' + h.id : h.id}
      data-testid={strip ? 'strip-tile' : 'tile'}
      data-hit={strip || still ? undefined : 'area'}
      data-kind={kind}
      data-talk={speaking ? '' : undefined}
      className={cn(
        'overflow-hidden bg-black transition-shadow duration-200',
        !square && 'rounded-[8px]',
        strip ? 'relative size-[65.5px] flex-none snap-start' : 'absolute',
        onTap && 'cursor-pointer',
        strip && !strip.on && 'opacity-82',
        bg && 'ph-fill bg-contain! bg-no-repeat',
        kind === 'cover' && 'bg-cover!',
        kind === 'blk' && 'grid place-items-center text-white/55',
        kind === 'nick' && 'grid place-items-center font-bold text-white',
        speaking && !strip && 'shadow-[inset_0_0_0_3.41px_var(--ring)]',
        strip?.on && (speaking ? 'shadow-[inset_0_0_0_2.73px_white,inset_0_0_0_5.46px_var(--ring)]' : 'shadow-[inset_0_0_0_2.73px_white]'),
        strip && !strip.on && speaking && 'shadow-[inset_0_0_0_3.41px_var(--ring)]',
      )}
      style={{ ...(box && { left: box.x, top: box.y, width: box.w, height: box.h }), backgroundImage: bg ? `url(/assets/${bg}.webp)` : undefined }}
    >
      {kind === 'cover' && (
        <>
          {coverC === 'ph-cover' && <video className="absolute inset-0 size-full object-cover" src="/assets/cover.mp4" muted loop autoPlay playsInline aria-hidden />}
          {unify ? (
            <span className={tagCls} data-testid="cover-badge">
              <Repeat aria-hidden />
              {size !== 'sm' && tr(lang, 'coverBadge')}
            </span>
          ) : (
            <span className="absolute top-[5.46px] left-[5.46px] rounded-[6px] bg-black/60 px-[6.82px] text-xs leading-[20.47px] font-bold text-white">
              {tr(lang, 'coverBadge')}
            </span>
          )}
        </>
      )}
      {weak && (
        <span
          className="absolute top-[5.46px] left-[5.46px] z-2 flex h-[21.83px] items-center gap-[4.09px] rounded-[6px] bg-black/60 px-[6.82px] text-xs font-bold text-white [&_svg]:size-[13.65px]"
          data-testid="weak"
        >
          <Signal />
          {tr(lang, 'weak')}
        </span>
      )}
      {body}
      {more}
    </div>
  )
}

/** Nhãn tối mờ góc dưới trái: icon mic tắt, あなた, tên, GUEST (v2.13). */
function Label({ size, grid, children }: { size: 'sm' | 'md' | 'lg'; grid?: boolean; children: ReactNode }) {
  return (
    <span
      data-testid="tile-label"
      className={cn(
        'absolute flex max-w-[calc(100%-10.92px)] items-center gap-[4.09px] overflow-hidden rounded-[6px] bg-black/60 font-semibold tracking-[.01em] whitespace-nowrap text-white [&_svg]:size-[13.65px] [&_svg]:shrink-0',
        size === 'sm' && 'bottom-[4.09px] left-[4.09px] h-[20.47px] px-[5.46px] text-xs',
        size === 'md' && 'bottom-[5.46px] left-[5.46px] h-[23.2px] px-[8.19px] text-xs',
        size === 'lg' && 'bottom-[8.19px] left-[8.19px] h-[27.29px] px-[10.92px] text-sm',
        grid && 'grid h-auto! grid-cols-[auto_auto] justify-items-start gap-x-1 gap-y-0 py-[3px] leading-4',
      )}
    >
      {children}
    </span>
  )
}
