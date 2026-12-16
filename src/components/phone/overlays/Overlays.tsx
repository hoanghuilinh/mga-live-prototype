'use client'
// Overlay theo S.overlay (overlayHTML của v2.29). Thêm dần theo từng đợt; tên chưa port thì không vẽ gì.
import { EyeOff, Hand, LoaderCircle, MicOff, Pin, UserX } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { tr } from '@/i18n/app'
import { liveActions } from '@/lib/sim/actions'
import { usePhoneEnv, useSim, useSimApi } from '@/lib/sim/context'
import { displayName } from '@/i18n/app'
import { commentText } from '../live/CommentList'
import { SheetItem } from '../parts/SheetItem'
import { Lines } from '../parts/Lines'
import { AlertBox } from './AlertBox'
import { Sheet } from './Sheet'

export function Overlays() {
  const { lang } = usePhoneEnv()
  const overlay = useSim((x) => x.overlay)
  const a = liveActions(useSimApi(), lang)
  const t = (k: Parameters<typeof tr>[1], ...v: (string | number)[]) => tr(lang, k, ...v)

  const thumbMine = useSim((x) => x.thumbMine)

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
    case 'countdown':
      return <Countdown onCancel={a.close} />
    case 'tileMenu':
      return <TileMenu a={a} />
    case 'cmenu':
      return <CommentMenu a={a} />
    default:
      return null
  }
}

type Acts = ReturnType<typeof liveActions>

/** A6: đếm ngược 3 giây trước khi chuyển từ video chờ sang camera; lớp phủ tối 75%. */
function Countdown({ onCancel }: { onCancel: () => void }) {
  const { lang, land } = usePhoneEnv()
  const cd = useSim((x) => x.cd)
  return (
    <>
      <div aria-hidden className="absolute inset-0 z-40 bg-black/75" />
      <div
        className={cn('dark absolute inset-x-0 bottom-0 z-41 flex flex-col items-center justify-center gap-[19.1px] text-foreground', land ? 'top-0' : 'top-[24.5px]')}
        data-testid="countdown"
      >
        <p className="text-sm font-medium">{tr(lang, 'startingIn')}</p>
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

/** Quản lý khách trên sân khấu (nút ⋯ ở ô đang phóng to): tắt mic, mời rời sân khấu. */
function TileMenu({ a }: { a: Acts }) {
  const { lang } = usePhoneEnv()
  const h = useSim((x) => x.hosts.find((y) => y.id === x.ov?.id))
  const p2 = useSim((x) => x.p2)
  if (!h) return null
  return (
    <Sheet label="GUEST" onClose={a.close} testId="tile-menu">
      <div className="flex items-center gap-3.5 px-4 py-3.5">
        {p2 && <Initial name={displayName(h.name, lang)} />}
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

function Initial({ name }: { name: string }) {
  return (
    <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-muted text-sm text-muted-foreground">
      {name.slice(0, 1).toUpperCase()}
    </span>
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
  if (!c) return null
  const name = displayName(c.name ?? '', lang)
  const own = c.name === me
  const fan = !c.artist && !c.guest && !own
  const isPinned = pinned?.id === c.id
  return (
    <Sheet label={name} onClose={a.close} testId="cmenu">
      <div className="flex w-full items-start gap-3.5 border-y border-transparent px-4 py-3.5" data-testid="cm-head">
        <Initial name={name} />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="flex items-center gap-1 text-base leading-[22px] font-medium">
            {name}
            {c.artist ? <Badge variant="outline">ARTIST</Badge> : c.guest ? <Badge>GUEST</Badge> : null}
          </span>
          <p className="text-sm leading-5 text-muted-foreground">{commentText(c, lang)}</p>
        </div>
      </div>
      <hr className="border-border" />
      {own && (
        <SheetItem
          icon={<Pin />}
          title={tr(lang, isPinned ? 'unpin' : 'pinIt')}
          desc={!isPinned && pinned ? tr(lang, 'pinReplaceSub') : undefined}
          onClick={a.pin}
          testId="cm-pin"
        />
      )}
      {fan && <SheetItem icon={<Hand />} title={tr(lang, 'inviteStage')} onClick={a.inviteC} testId="cm-invite" />}
      {!own && <SheetItem icon={<EyeOff />} title={tr(lang, 'hideC')} onClick={a.hide} testId="cm-hide" />}
    </Sheet>
  )
}
