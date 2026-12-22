'use client'
// Overlay theo S.overlay (overlayHTML của v2.29). Thêm dần theo từng đợt; tên chưa port thì không vẽ gì.
import { PersonAvatar } from '../parts/PersonAvatar'
import { Ban, EyeOff, Film, Flag, Hand, Info, LoaderCircle, MicOff, Pin, RefreshCcw, Square, UserX, Video, Volume2, VolumeOff, X } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { tr } from '@/i18n/app'
import { liveActions } from '@/lib/sim/actions'
import { usePhoneEnv, useSim, useSimApi } from '@/lib/sim/context'
import { displayName } from '@/i18n/app'
import { commentText } from '../live/CommentList'
import { SheetItem } from '../parts/SheetItem'
import { SwitchMark } from '../parts/SwitchMark'
import { Alert, AlertTitle } from '@/components/ui/alert'
import { fmt } from '@/lib/format'
import { COVER_LIB, MEDIA, THUMB_LIB, myShare, slotsLeft, type Comment, type Media } from '@/lib/sim/types'
import { Lines } from '../parts/Lines'
import { AlertBox } from './AlertBox'
import { Sheet } from './Sheet'
import { PartsSheet } from './Parts'
import { FanInvite, OsPerm, OsShare, ShareSheet } from './Fan'
import { fanActions } from '@/lib/sim/fan'

export function Overlays() {
  const { lang } = usePhoneEnv()
  const overlay = useSim((x) => x.overlay)
  const api = useSimApi()
  const a = liveActions(api, lang)
  const f = fanActions(api, lang)
  const t = (k: Parameters<typeof tr>[1], ...v: (string | number)[]) => tr(lang, k, ...v)

  const thumbMine = useSim((x) => x.thumbMine)
  // Tên người bị đuổi, chặn (P3, P5) cho câu hỏi xác nhận.
  const modName = useSim((x) => displayName(x.comments.find((c) => c.id === x.ov?.id)?.name ?? 'mika', lang))

  /** Sheet chọn nguồn (pick của v2.29): tiêu đề 17, gợi ý 14, nút chính và キャンセル. */
  const pick = (title: string, hint: string, acts: React.ReactNode) => (
    <Sheet label={title} onClose={a.close} testId="pick-sheet">
      <header className="flex flex-col gap-1.5 px-4 py-4 text-center">
        <h2 className="text-[17px] leading-[22px] font-semibold">{title}</h2>
        <p className="text-sm leading-5 text-muted-foreground">
          <Lines text={hint} />
        </p>
      </header>
      <footer className="grid gap-2 px-4 py-4">
        {acts}
        <Button variant="outline" className="w-full" onClick={a.close}>
          {t('cancel')}
        </Button>
      </footer>
    </Sheet>
  )

  switch (overlay) {
    case 'coverSheet':
      return pick(
        t('pickTitle'),
        t('pickHint'),
        <Button className="w-full" onClick={a.pickRoll}>
          {t('pickRoll')}
        </Button>,
      )
    case 'coverLib':
      return <LibSheet title={t('libCoverT')} sub={`${t('recents')} · ${t('pickLimit')}`} items={COVER_LIB} onSel={(m) => a.coverSel(m.c, m.kind)} onClose={a.close} testId="cover-lib" />
    case 'thumbLib':
      return <LibSheet title={t('libPhotoT')} sub={`${t('recents')} · ${t('libPhotos')}`} items={THUMB_LIB} onSel={(m) => a.thumbSel(m.c)} onClose={a.close} testId="thumb-lib" />
    case 'thumbSheet':
      return pick(
        t('thumbPickT'),
        t('thumbHint'),
        <>
          <Button className="w-full" onClick={a.thumbRoll}>
            {t('thumbRoll')}
          </Button>
          {thumbMine && (
            <Button variant="secondary" className="w-full" onClick={a.thumbReset}>
              {t('thumbReset')}
            </Button>
          )}
        </>,
      )
    case 'loading':
      return (
        <div className="absolute inset-0 z-40 grid place-items-center bg-black/30 backdrop-blur-sm text-white" role="status" aria-label="Loading" data-testid="loading">
          <LoaderCircle className="motion-safe:animate-spin" style={{ width: 49.13, height: 49.13 }} />
        </div>
      )
    case 'removeCover':
      return (
        <AlertBox
          message={t('removeCoverQ')}
          buttons={[
            { label: t('cancel'), onClick: a.close, kind: 'outline' },
            { label: t('ok'), onClick: a.removeCoverOk, kind: 'destructive' },
          ]}
        />
      )
    case 'err001':
      return (
        <AlertBox
          title={t('error')}
          message={t('err001')}
          buttons={[
            { label: t('close'), onClick: a.close, kind: 'outline' },
            { label: t('retry'), onClick: a.retry },
          ]}
        />
      )
    // E1: hết 10 giây vẫn chưa có mạng. E2: mất mạng hẳn, OK về danh sách. Bấm ra ngoài không đóng.
    case 'err008':
      return <AlertBox title={t('netErr')} message={t('err008')} buttons={[{ label: t('reconnect'), onClick: a.reconnect }]} />
    case 'err007':
      return <AlertBox title={t('netErr')} message={t('err007')} buttons={[{ label: t('ok'), onClick: a.toList }]} />
    // E4: app cũ không hỗ trợ phát nhiều người; ストアを開く là chỗ prototype thay app thật (toast).
    case 'err004':
      return (
        <AlertBox
          message={t('err004')}
          buttons={[
            { label: t('close'), onClick: a.close, kind: 'outline' },
            { label: t('openStore'), onClick: a.openStore },
          ]}
        />
      )
    // D7 (phase 1): chưa ai phát, chỉ báo ở danh sách live. D8: buổi live kết thúc, bấm ra ngoài không đóng.
    case 'fanInvite':
      return <FanInvite />
    case 'osPerm':
      return <OsPerm />
    case 'share':
      return <ShareSheet />
    case 'osShare':
      return <OsShare />
    case 'leaveConfirm':
      return (
        <AlertBox
          message={t('leaveQ')}
          buttons={[
            { label: t('cancel'), onClick: a.close, kind: 'outline' },
            { label: t('leaveStage'), onClick: f.leaveOk, kind: 'destructive' },
          ]}
        />
      )
    case 'noLive':
      return <AlertBox title={t('noLiveT')} message={t('noLiveS')} buttons={[{ label: t('ok'), onClick: a.close }]} />
    case 'progEnded':
      return <AlertBox message={t('progEnded')} buttons={[{ label: t('leaveRoom'), onClick: a.toList }]} />
    case 'err006':
      return <AlertBox message={t('err006')} buttons={[{ label: t('ok'), onClick: a.close }]} />
    case 'endConfirm':
      return (
        <AlertBox
          title={t('endQ')}
          message={t('endSub')}
          buttons={[
            { label: t('cancel'), onClick: a.close, kind: 'outline' },
            { label: t('endConfirm'), onClick: a.endOk, kind: 'destructive' },
          ]}
        />
      )
    case 'parts':
      return <PartsSheet a={a} />
    case 'mediaPick':
      return <MediaPick a={a} />
    case 'mediaPrev':
      return <MediaPrev a={a} />
    case 'shareMenu':
      return <ShareMenu a={a} />
    // E7: file không chia sẻ được; OK quay lại thư viện.
    case 'fileErr':
      return <AlertBox title={t('fileErrT')} message={t('fileErrS')} buttons={[{ label: 'OK', onClick: a.mediaPick }]} />
    case 'countdown':
      return <Countdown onCancel={a.close} />
    case 'coverMenu':
      return <CoverMenu a={a} />
    case 'tileMenu':
      return <TileMenu a={a} />
    case 'cmenu':
      return <CommentMenu a={a} />
    case 'fmenu':
      return <FanMenu />
    case 'kickQ':
    case 'blockQ': {
      const kick = overlay === 'kickQ'
      return (
        <AlertBox
          title={t(kick ? 'kickQ' : 'blockQ', modName)}
          message={t(kick ? 'kickQS' : 'blockQS')}
          buttons={[
            { label: t('cancel'), onClick: a.close, kind: 'outline' },
            { label: t(kick ? 'kickBtn' : 'blockBtn'), onClick: kick ? a.kickOk : a.blockOk, kind: 'destructive' },
          ]}
        />
      )
    }
    case 'kickedFan':
      return <AlertBox title={t('kickedFanT')} message={t('kickedFanS')} buttons={[{ label: 'OK', onClick: a.toList }]} />
    default:
      return null
  }
}

type Acts = ReturnType<typeof liveActions>

/** A6: đếm ngược 3 giây trước khi chuyển từ video chờ sang camera; lớp phủ tối 75%. */
function Countdown({ onCancel }: { onCancel: () => void }) {
  const { lang, land } = usePhoneEnv()
  const cd = useSim((x) => x.cd)
  const toCam = useSim((x) => x.cdGo === 'camera')
  return (
    <>
      <div aria-hidden className="absolute inset-0 z-40 bg-black/75" />
      <div
        className={cn('dark absolute inset-x-0 bottom-0 z-41 flex flex-col items-center justify-center gap-[19.1px] text-foreground', land ? 'top-0' : 'top-[24.5px]')}
        data-testid="countdown"
      >
        <p className="text-sm font-medium">{tr(lang, toCam ? 'switchingIn' : 'startingIn')}</p>
        <div className="text-[87.33px] leading-none font-extrabold tabular-nums" role="timer" aria-live="assertive">
          {cd}
        </div>
        <Button variant="secondary" onClick={onCancel}>
          {tr(lang, 'cancel')}
        </Button>
      </div>
    </>
  )
}

/** v3.06: menu của viên ふた絵 cạnh ô bình luận, cùng kiểu menu chia sẻ (v2.25). */
function CoverMenu({ a }: { a: Acts }) {
  const { lang } = usePhoneEnv()
  const t = (k: Parameters<typeof tr>[1]) => tr(lang, k)
  const d = useSim((x) => fmt(x.now - x.coverStart))
  const c = useSim((x) => x.coverC)
  const opt = useSim((x) => x.opt)
  // Trang so sánh media-controls: cùng khung với menu chia sẻ (tiêu đề, 変更 trước, mục kết thúc sau).
  if (opt === 'M1' || opt === 'M2')
    return (
      <Sheet label={t('coverOn')} onClose={a.close} testId="cover-menu">
        <MenuHead thumb={c} title={t('coverOn')} sub={d} />
        <SheetItem icon={<RefreshCcw />} title={t('changeShare')} onClick={a.coverChange} testId="cover-change" />
        {opt === 'M1' ? (
          <SheetItem icon={<Square />} title={t('coverStop')} desc={t('toCameraDesc')} onClick={a.toCamera} destructive testId="cover-to-camera" />
        ) : (
          <SheetItem icon={<Video />} title={t('toCameraItem')} onClick={a.toCamera} testId="cover-to-camera" />
        )}
      </Sheet>
    )
  return (
    <Sheet label={t('coverLive')} onClose={a.close} testId="cover-menu">
      <div className="flex w-full items-center gap-3.5 px-4 py-[15px]">
        <span aria-hidden className="ph-fill size-10 shrink-0 rounded-[8px] bg-black bg-cover!" style={{ backgroundImage: `url(/assets/${c}.webp)` }} />
        <span className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="text-base leading-[22px] font-medium">{t('coverLive')}</span>
          <span className="text-sm leading-5 text-muted-foreground tabular-nums">{d}</span>
        </span>
      </div>
      <SheetItem icon={<Video />} title={t('toCameraItem')} onClick={a.toCamera} testId="cover-to-camera" />
      <SheetItem icon={<RefreshCcw />} title={t('coverChangeItem')} onClick={a.coverChange} testId="cover-change" />
    </Sheet>
  )
}

/** Đầu menu nội dung đang phát (so sánh media-controls): ảnh nhỏ 40 bo 8, tên trạng thái, thời gian. */
function MenuHead({ thumb, title, sub }: { thumb: string; title: string; sub: string }) {
  return (
    <div className="flex w-full items-center gap-3.5 px-4 py-[15px]">
      <span aria-hidden className="ph-fill size-10 shrink-0 rounded-[8px] bg-black bg-cover!" style={{ backgroundImage: `url(/assets/${thumb}.webp)` }} />
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="text-base leading-[22px] font-medium">{title}</span>
        <span className="text-sm leading-5 text-muted-foreground tabular-nums">{sub}</span>
      </span>
    </div>
  )
}

/** Quản lý khách trên sân khấu (nút ⋯ ở ô đang phóng to): tắt mic, mời rời sân khấu. */
function TileMenu({ a }: { a: Acts }) {
  const { lang } = usePhoneEnv()
  const h = useSim((x) => x.hosts.find((y) => y.id === x.ov?.id))
  const p2 = useSim((x) => x.p2)
  if (!h) return null
  return (
    <Sheet label="GUEST" onClose={a.close} testId="tile-menu">
      <div className="flex items-center gap-3.5 px-4 py-3.5">
        {p2 && <PersonAvatar name={h.name} label={displayName(h.name, lang)} />}
        <span className="flex items-center gap-2 text-base leading-[22px] font-medium">
          {p2 && displayName(h.name, lang)}
          <Badge>GUEST</Badge>
        </span>
      </div>
      <SheetItem icon={<MicOff />} title={tr(lang, 'muteGuest')} onClick={a.muteGuest} disabled={!h.mic} />
      <SheetItem icon={<UserX />} title={tr(lang, 'removeGuest')} onClick={a.removeGuest} destructive />
    </Sheet>
  )
}

/**
 * Menu khi nghệ sĩ bấm một bình luận (cmenu của v2.29): đầu sheet là người gửi và nội dung;
 * bình luận của mình thì ghim/bỏ ghim, của fan thì mời lên sân khấu; của người khác thì ẩn.
 */
function CommentMenu({ a }: { a: Acts }) {
  const { lang } = usePhoneEnv()
  const c = useSim((x) => x.comments.find((y) => y.id === x.ov?.id) ?? (x.pinned && x.pinned.id === x.ov?.id ? x.pinned : undefined))
  const me = useSim((x) => x.me)
  const pinned = useSim((x) => x.pinned)
  const left = useSim(slotsLeft)
  const prop = useSim((x) => x.prop)
  const slow = useSim((x) => x.slow)
  if (!c) return null
  const name = displayName(c.name ?? '', lang)
  const own = c.name === me
  const fan = !c.artist && !c.guest && !own
  const isPinned = pinned?.id === c.id
  return (
    <Sheet label={name} onClose={a.close} testId="cmenu">
      <CmHead c={c} />
      {own && (
        <SheetItem
          icon={<Pin />}
          title={tr(lang, isPinned ? 'unpin' : 'pinIt')}
          desc={!isPinned && pinned ? tr(lang, 'pinReplaceSub') : undefined}
          onClick={a.pin}
          testId="cm-pin"
        />
      )}
      {fan && (
        // Hết chỗ (tính cả lời mời đang chờ) thì mục mời mờ và ghi lý do; còn 1 đến 2 chỗ thì ghi số chỗ.
        <SheetItem
          icon={<Hand />}
          title={tr(lang, 'inviteStage')}
          desc={left <= 0 ? tr(lang, 'stageFullShort') : left <= 2 ? tr(lang, 'spotsLeft', left) : undefined}
          disabled={left <= 0}
          onClick={a.inviteC}
          testId="cm-invite"
        />
      )}
      {!own && <SheetItem icon={<EyeOff />} title={tr(lang, 'hideC')} onClick={a.hide} testId="cm-hide" />}
      {/* P3, P5: đuổi khỏi buổi live, chặn (mọi đề xuất trừ slow mode, như v2.29). */}
      {fan && prop && prop !== 'slow' && (
        <>
          <hr className="mx-4 border-border" />
          <SheetItem icon={<UserX />} title={tr(lang, 'kickC')} desc={tr(lang, 'kickSub')} onClick={a.kickC} destructive testId="cm-kick" />
          <SheetItem icon={<Ban />} title={tr(lang, 'blockC')} desc={tr(lang, 'blockSub')} onClick={a.blockC} destructive testId="cm-block" />
        </>
      )}
      {/* P1: công tắc slow mode. */}
      {prop === 'slow' && (
        <>
          <hr className="mx-4 border-border" />
          <SheetItem title={tr(lang, 'slow')} desc={tr(lang, 'slowSub')} checked={slow} onClick={a.slow} end={<SwitchMark on={slow} />} testId="cm-slow" />
        </>
      )}
    </Sheet>
  )
}

/** Đầu menu bình luận (cmHead của v2.29): chữ cái đầu, tên, nhãn, nội dung; đường kẻ hết bề ngang. */
function CmHead({ c }: { c: Comment }) {
  const { lang } = usePhoneEnv()
  const name = displayName(c.name ?? '', lang)
  return (
    <>
      <div className="flex w-full items-start gap-3.5 border-y border-transparent px-4 py-3.5" data-testid="cm-head">
        <PersonAvatar name={c.name ?? ''} label={name} />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="flex items-center gap-1 text-base leading-[22px] font-medium">
            {name}
            {c.artist ? <Badge variant="outline">ARTIST</Badge> : c.guest ? <Badge>GUEST</Badge> : null}
          </span>
          <p className="text-sm leading-5 text-muted-foreground">{commentText(c, lang)}</p>
        </div>
      </div>
      <hr className="border-border" />
    </>
  )
}

/** P6: fan chạm bình luận của người khác: chỉ có 通報する. */
function FanMenu() {
  const { lang } = usePhoneEnv()
  const f = fanActions(useSimApi(), lang)
  const c = useSim((x) => x.comments.find((y) => y.id === x.ov?.id))
  if (!c) return null
  return (
    <Sheet label={displayName(c.name ?? '', lang)} onClose={f.close} testId="fmenu">
      <CmHead c={c} />
      <SheetItem icon={<Flag />} title={tr(lang, 'report')} desc={tr(lang, 'reportSub')} onClick={f.reportC} testId="fm-report" />
    </Sheet>
  )
}

/** Tiêu đề sheet có nút X (shh của v2.29): chữ 17 đậm ở lề 16, nút X 44 pt. */
export function SheetHead({ title, onClose }: { title: string; onClose: () => void }) {
  const { lang } = usePhoneEnv()
  return (
    <header className="mx-4 mb-[10.92px] flex h-11 flex-none items-center">
      <h2 className="min-w-0 flex-1 text-[17px] leading-[22px] font-semibold">{title}</h2>
      <Button variant="ghost" size="icon" className="-mr-3 rounded-full" aria-label={tr(lang, 'closeL')} onClick={onClose} data-testid="sheet-x">
        <X className="size-4!" />
      </Button>
    </header>
  )
}

/** A17: thư viện ảnh mô phỏng, lưới 3 cột, video có thời lượng. */
function MediaPick({ a }: { a: Acts }) {
  const { lang } = usePhoneEnv()
  const t = (k: Parameters<typeof tr>[1]) => tr(lang, k)
  return <LibSheet title={t('mediaTitle')} sub={`${t('recents')} · ${t('pickLimit')}`} items={MEDIA} onSel={(_, i) => a.mediaSel(i)} onClose={a.close} testId="media-pick" />
}

/**
 * Thư viện ảnh mô phỏng (bộ chọn của hệ điều hành): lưới 3 cột, video có thời lượng.
 * Dùng cho chia sẻ (A17), chọn video chờ (A4, A6) và thumbnail (A2), v3.07.
 */
function LibSheet({ title, sub, items, onSel, onClose, testId }: { title: string; sub: string; items: Media[]; onSel: (m: Media, i: number) => void; onClose: () => void; testId: string }) {
  const { lang, land } = usePhoneEnv()
  const t = (k: Parameters<typeof tr>[1]) => tr(lang, k)
  return (
    <Sheet label={title} onClose={onClose} testId={testId}>
      <SheetHead title={title} onClose={onClose} />
      <p className="mx-4 mb-[10.92px] text-sm leading-5 text-muted-foreground">{sub}</p>
      <div className="px-4">
        {/* Màn ngang: 6 cột để thấy cả thư viện không phải cuộn (v3.07). */}
        <div className={cn('grid gap-[4.09px]', land ? 'grid-cols-6' : 'grid-cols-3')}>
          {items.map((m, i) => (
            <button
              key={i}
              type="button"
              aria-label={m.kind === 'video' ? `${t('libVideo')} ${m.d}` : `${t('libPhoto')} ${i + 1}`}
              className="ph-fill relative aspect-square rounded-[5.46px] bg-black"
              style={{ backgroundImage: `url(/assets/${m.c}.webp)` }}
              onClick={() => onSel(m, i)}
              data-testid="media-item"
              data-hit="area"
            >
              {m.kind === 'video' && (
                <span className="absolute right-[5.46px] bottom-[5.46px] inline-flex items-center gap-[4.09px] rounded-[5.46px] bg-black/55 px-[5.46px] py-px text-xs leading-[17.14px] font-bold text-white [&_svg]:size-[13.65px]">
                  <Film aria-hidden />
                  {m.d}
                </span>
              )}
            </button>
          ))}
        </div>
        <p className="mt-[10.92px] text-center text-sm leading-5 text-muted-foreground">{t('osLib')}</p>
      </div>
    </Sheet>
  )
}

/** A18: xem trước nội dung; video có công tắc phát tiếng (bật thì mic tắt khi chia sẻ). */
function MediaPrev({ a }: { a: Acts }) {
  const { lang } = usePhoneEnv()
  const t = (k: Parameters<typeof tr>[1]) => tr(lang, k)
  const p = useSim((x) => x.pick)
  const mine = useSim((x) => !!myShare(x))
  if (!p) return null
  const v = p.kind === 'video'
  return (
    <Sheet label={t('prevTitle')} onClose={a.close} testId="media-prev">
      <SheetHead title={t('prevTitle')} onClose={a.close} />
      <div className="px-4">
        <div
          className={cn('relative mb-[13.65px] h-[259.27px] overflow-hidden rounded-[18px] bg-black bg-contain bg-center bg-no-repeat')}
          style={v ? undefined : { backgroundImage: `url(/assets/${p.c}.webp)` }}
          data-testid="media-box"
        >
          {v && <video className="absolute inset-0 size-full object-contain" src="/assets/cover.mp4" muted loop autoPlay playsInline aria-hidden />}
        </div>
      </div>
      {v && (
        <SheetItem
          icon={p.audio ? <Volume2 /> : <VolumeOff />}
          title={t('withAudio')}
          desc={<span className={cn(p.audio && 'text-destructive')}>{t(p.audio ? 'micOffSub' : 'micOnSub')}</span>}
          checked={p.audio}
          end={<SwitchMark on={p.audio} />}
          onClick={a.mediaAudio}
          testId="media-audio"
        />
      )}
      <div className="px-4">
        <Alert className="w-auto">
          <Info />
          <AlertTitle className="text-sm leading-5 font-normal">
            {v ? t('loopNote') : ''}
            {t('prevNote')}
          </AlertTitle>
        </Alert>
      </div>
      <footer className="grid gap-2 px-4 py-4">
        <Button className="w-full" onClick={a.shareStart} data-testid="share-start">
          {t(mine ? 'switchShare' : 'startShare')}
        </Button>
        <Button variant="outline" className="w-full" onClick={a.mediaPick}>
          {t('pickOther')}
        </Button>
      </footer>
    </Sheet>
  )
}

/** Menu của viên ■ 00:20 (v2.25): đang chia sẻ gì, 変更, 共有を停止. */
function ShareMenu({ a }: { a: Acts }) {
  const { lang } = usePhoneEnv()
  const t = (k: Parameters<typeof tr>[1]) => tr(lang, k)
  const sh = useSim(myShare)
  const opt = useSim((x) => x.opt)
  const d = useSim((x) => (x.share ? fmt(x.now - x.share.start) : ''))
  if (!sh) return null
  const v = sh.kind === 'video'
  const title = t(v ? 'sharingVideo' : 'sharingPhoto')
  return (
    <Sheet label={title} onClose={a.close} testId="share-menu">
      <div className="flex w-full items-center gap-3.5 px-4 py-[15px]">
        <span aria-hidden className="ph-fill size-10 shrink-0 rounded-[8px] bg-black" style={{ backgroundImage: `url(/assets/${sh.c}.webp)` }} />
        <span className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="text-base leading-[22px] font-medium">{title}</span>
          <span className="text-sm leading-5 text-muted-foreground" data-testid="share-menu-sub">
            <span className="tabular-nums">{d}</span>
            {v && ' · ' + t(sh.audio ? 'micOffShort' : 'loopShort')}
          </span>
        </span>
      </div>
      <SheetItem icon={<RefreshCcw />} title={t('changeShare')} onClick={a.shareMenuChange} testId="share-change" />
      <SheetItem icon={<Square />} title={t('stopShare')} onClick={a.shareStop} destructive={opt !== 'M2'} testId="share-stop" />
    </Sheet>
  )
}
