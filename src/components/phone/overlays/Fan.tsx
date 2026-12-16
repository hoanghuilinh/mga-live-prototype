'use client'
// Overlay của fan: lời mời lên sân khấu (fanInvite), hộp thoại quyền camera của hệ điều hành (osPerm),
// chia sẻ buổi live (share) và menu chia sẻ của máy (osShare). Theo overlayHTML của v2.29.
import { Check, Copy, Ellipsis, EllipsisVertical, RefreshCcw, Info, Link, MessageCircle, Mic, MicOff, SendHorizontal, Users, Video, VideoOff, X } from 'lucide-react'
import { Alert, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { displayName, tr, type AppKey } from '@/i18n/app'
import { fanActions } from '@/lib/sim/fan'
import { usePhoneEnv, useSim, useSimApi } from '@/lib/sim/context'
import { cn } from '@/lib/utils'
import { ShareIcon } from '../parts/icons'
import { SwitchMark } from '../parts/SwitchMark'
import { SheetHead } from './Overlays'
import { Sheet } from './Sheet'

const useT = () => {
  const { lang } = usePhoneEnv()
  return (k: AppKey, ...v: (string | number)[]) => tr(lang, k, ...v).replace('<wbr>', '​')
}

/** Dòng gọn trong cột bên phải của lời mời (item data-size="xs"): cao 44, icon 16, chữ 16. */
function Row({ icon, title, end, onClick, disabled, checked, testId }: {
  icon: React.ReactNode
  title: string
  end?: React.ReactNode
  onClick: () => void
  disabled?: boolean
  checked?: boolean
  testId: string
}) {
  return (
    <button
      type="button"
      role={checked !== undefined ? 'switch' : undefined}
      aria-checked={checked}
      disabled={disabled}
      onClick={onClick}
      className="flex h-11 w-full items-center gap-2.5 rounded-[18px] px-3 text-left outline-none hover:bg-muted/50 focus-visible:bg-muted/50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4"
      data-testid={testId}
    >
      {icon}
      <span className="min-w-0 flex-1 text-base leading-[22px] font-medium">{title}</span>
      {end}
    </button>
  )
}

/**
 * D4: lời mời lên sân khấu. Ai mời (phase 2 có avatar), vòng đếm ngược 30 giây rồi tự từ chối,
 * xem trước camera và công tắc camera, mic, đổi camera; câu nói rõ hậu quả; 参加する và 今回は辞退する.
 * D14: đã từ chối quyền camera thì có khung giải thích và 設定へ, vẫn tham gia bằng mic được.
 */
export function FanInvite() {
  const { lang } = usePhoneEnv()
  const t = useT()
  const a = fanActions(useSimApi(), lang)
  const p2 = useSim((x) => x.p2)
  const left = useSim((x) => x.fanInvLeft)
  const cam = useSim((x) => x.cam)
  const mic = useSim((x) => x.mic)
  const front = useSim((x) => x.front)
  const fanMe = useSim((x) => x.fanMe)
  const denied = useSim((x) => x.camDenied)
  const title = t('invitedBy', 'Haru')
  return (
    <Sheet label={title} testId="fan-invite">
      <section className="flex min-h-0 flex-col overflow-y-auto px-4 [scrollbar-width:none] *:flex-none">
        <div className="text-center">
          <div className="pointer-events-none relative mx-auto size-[81.9px]">
            {p2 ? (
              <i
                aria-hidden
                className="ph-fill absolute inset-[5.46px] rounded-full bg-[url(/assets/ph-av-haru.webp)]"
                data-testid="inviter-avatar"
              />
            ) : (
              <span className="absolute inset-[5.46px] grid place-items-center rounded-full bg-muted text-primary">
                <Users className="size-[32.75px]" aria-hidden />
              </span>
            )}
            <svg viewBox="0 0 60 60" className="absolute inset-0 -rotate-90" aria-hidden>
              <circle cx="30" cy="30" r="28" fill="none" stroke="var(--border)" strokeWidth="3" />
              <circle
                cx="30"
                cy="30"
                r="28"
                fill="none"
                stroke="var(--primary)"
                strokeWidth="3"
                strokeLinecap="round"
                strokeDasharray="176"
                strokeDashoffset={176 * (1 - left / 30)}
                className="transition-[stroke-dashoffset] duration-1000 ease-linear"
                data-testid="inv-ring"
              />
            </svg>
          </div>
          <h2 className="mt-[10.92px] text-lg leading-7 font-medium">{title}</h2>
          <p className="text-sm leading-5 text-muted-foreground" data-testid="inv-left">
            {t('autoDecline', left)}
          </p>
        </div>
        <div className="mt-[19.1px] flex items-center gap-[16.38px]">
          <div
            className={cn('relative size-[120.1px] flex-none overflow-hidden rounded-[18px]', cam ? 'ph-fill' : 'dark grid place-items-center bg-background text-foreground')}
            style={cam ? { backgroundImage: `url(/assets/${front ? 'ph-' + fanMe : 'ph-rear'}.webp)` } : undefined}
            data-testid="inv-preview"
            data-cam={cam ? 'on' : 'off'}
          >
            {!cam && (
              <span className="flex flex-col items-center gap-[5.46px]">
                <VideoOff className="size-[24.56px]" aria-hidden />
                {p2 && <span className="text-sm font-medium">{displayName(fanMe, lang)}</span>}
              </span>
            )}
            <Badge variant="secondary" className="absolute bottom-[5.46px] left-[5.46px]">
              {t('preview')}
            </Badge>
            {!mic && (
              <span
                className="absolute top-[5.46px] right-[5.46px] grid size-[27.3px] place-items-center rounded-full bg-black/60 text-white [&_svg]:size-[16.38px]"
                aria-label={t('micOffL')}
                role="img"
              >
                <MicOff />
              </span>
            )}
          </div>
          <div className="flex min-w-0 flex-1 flex-col">
            <Row icon={cam ? <Video /> : <VideoOff />} title={t('camera')} checked={cam} end={<SwitchMark on={cam} />} onClick={a.invCam} testId="inv-cam" />
            <Row icon={mic ? <Mic /> : <MicOff />} title={t('mic')} checked={mic} end={<SwitchMark on={mic} />} onClick={a.mic} testId="inv-mic" />
            <Row icon={<RefreshCcw />} title={t('flipCam')} disabled={!cam} onClick={a.flip} testId="inv-flip" />
          </div>
        </div>
        <Alert className="mt-[19.1px]">
          <Info />
          <AlertTitle className="text-base leading-[22px]">{t('consent')}</AlertTitle>
        </Alert>
        {denied && (
          <Alert className="mt-[10.92px]" role="note" data-testid="cam-denied">
            <VideoOff />
            <AlertTitle className="text-base leading-[22px]">{t('camDenied')}</AlertTitle>
            <div className="col-start-2 pt-1">
              <Button variant="link" size="sm" className="h-11 px-0" onClick={a.toSettings}>
                {t('toSettings')}
              </Button>
            </div>
          </Alert>
        )}
      </section>
      <footer className="flex flex-none flex-col gap-2 px-4 py-4">
        <Button size="lg" className="w-full" onClick={a.accept} data-testid="inv-accept">
          {t('agreeJoin')}
        </Button>
        <Button size="lg" variant="outline" className="w-full" onClick={a.decline} data-testid="inv-decline">
          {t('declineInv')}
        </Button>
      </footer>
    </Sheet>
  )
}

/** D14: hộp thoại quyền camera của hệ điều hành (vẽ minh hoạ): iOS 2 nút một hàng, Android 2 nút xếp dọc. */
export function OsPerm() {
  const { lang, dev, land } = usePhoneEnv()
  const t = useT()
  const a = fanActions(useSimApi(), lang)
  const and = dev === 'android'
  return (
    <>
      <div aria-hidden className="absolute inset-0 z-44 bg-black/30 backdrop-blur-sm" />
      <div
        role="alertdialog"
        aria-modal
        aria-labelledby="os-perm-t"
        className={cn(
          'absolute left-1/2 z-45 -translate-1/2',
          land ? 'top-1/2' : 'top-[calc(50%+12.25px)]',
          'overflow-hidden text-center text-popover-foreground',
          and ? 'w-[322px] rounded-[22px] bg-popover pt-[24.56px] pb-[10.92px]' : 'w-[283.8px] rounded-[14px] bg-popover/97 backdrop-blur-[27.3px]',
        )}
        data-testid="os-perm"
      >
        {and && <Video className="mx-auto size-[27.3px] text-primary" aria-hidden />}
        <b
          id="os-perm-t"
          className={cn('block text-base leading-[1.35] text-pretty', and ? 'px-[24.56px] pt-[10.92px] pb-[16.38px] font-medium' : 'px-[19.1px] pt-[20.47px] pb-[2.73px] font-bold')}
        >
          {t(and ? 'osPermTA' : 'osPermT')}
        </b>
        {!and && <p className="px-[19.1px] pt-[2.73px] pb-[19.1px] text-sm leading-5">{t('osPermS')}</p>}
        {and ? (
          <div className="flex flex-col gap-[5.46px] px-[16.38px]">
            <button type="button" className="h-12 rounded-full bg-secondary text-base font-medium text-secondary-foreground" onClick={a.permAllow}>
              {t('allowWhile')}
            </button>
            <button type="button" className="h-12 rounded-full bg-secondary text-base font-medium text-secondary-foreground" onClick={a.permDeny}>
              {t('dontAllow')}
            </button>
          </div>
        ) : (
          <div className="flex border-t">
            <button type="button" className="h-11 flex-1 text-base text-primary" onClick={a.permDeny}>
              {t('dontAllow')}
            </button>
            <button type="button" className="h-11 flex-1 border-l text-base font-semibold text-primary" onClick={a.permAllow}>
              OK
            </button>
          </div>
        )}
      </div>
    </>
  )
}

/**
 * P22 (phase 2): chia sẻ buổi live. Thẻ xem trước link (OGP), chữ soạn sẵn, リンクをコピー (đổi thành コピーしました tại chỗ)
 * và ほかのアプリ (menu chia sẻ của máy). Đóng bằng × góc phải, chạm ra ngoài hoặc kéo xuống.
 */
export function ShareSheet() {
  const { lang } = usePhoneEnv()
  const t = useT()
  const a = fanActions(useSimApi(), lang)
  const copied = useSim((x) => x.copied)
  return (
    <Sheet label={t('shareTitle')} onClose={a.close} testId="share-sheet">
      <SheetHead title={t('shareTitle')} onClose={a.close} />
      <section className="flex min-h-0 flex-col overflow-y-auto px-4 [scrollbar-width:none]">
        <div className="flex-none overflow-hidden rounded-[26px] pb-4 ring-1 ring-foreground/10" role="group" aria-label={t('previewLbl')} data-testid="og-card">
          <div className="ph-fill relative h-[171.9px] bg-[url(/assets/ph-thumb1.webp)]">
            <Badge variant="destructive" className="absolute top-[10.92px] left-[10.92px]">
              <i aria-hidden className="block size-[8.19px] rounded-full bg-current" />
              LIVE
            </Badge>
            <span className="absolute right-[10.92px] bottom-[10.92px] inline-flex items-center gap-[5.46px] rounded-[6px] bg-black/55 py-[2.73px] pr-[8.19px] pl-[4.09px] text-xs leading-[17.14px] font-bold text-white">
              <i aria-hidden className="block size-[16.38px] flex-none bg-[url(/assets/mga-logo.png)] bg-contain bg-center bg-no-repeat" />
              RingoJam
            </span>
          </div>
          <header className="flex flex-col gap-1.5 px-4 pt-4">
            <p className="text-sm leading-5 text-muted-foreground">ringojam.app</p>
            <h3 className="text-[17px] leading-[22px] font-semibold">{t('ogTitle')}</h3>
            <p className="text-sm leading-5 text-muted-foreground">{t('ogLive')}</p>
          </header>
        </div>
        <div className="mt-[13.65px] grid flex-none gap-0.5 rounded-[18px] border px-4 py-3" data-testid="share-text">
          <p className="text-base leading-[22px] font-medium">{t('shareText')}</p>
          <p className="text-sm leading-5 text-primary">ringojam.app/live/20261110-mga</p>
        </div>
      </section>
      <footer className="flex flex-none flex-col gap-2 px-4 py-4">
        <Button className="w-full" onClick={a.copyLink} data-testid="copy-link">
          {copied ? <Check data-icon="inline-start" /> : <Link data-icon="inline-start" />}
          <span aria-live="polite">{t(copied ? 'copiedShort' : 'copyLink')}</span>
        </Button>
        <Button variant="outline" className="w-full" onClick={a.osShare} data-testid="os-share">
          <ShareIcon data-icon="inline-start" />
          {t('moreApps')}
        </Button>
      </footer>
    </Sheet>
  )
}

/** Menu chia sẻ của hệ điều hành (hình minh hoạ): thẻ link, 4 ứng dụng, chú thích “イメージ”. */
export function OsShare() {
  const { lang, dev } = usePhoneEnv()
  const and = dev === 'android'
  const t = useT()
  const a = fanActions(useSimApi(), lang)
  const apps: [typeof Copy, AppKey, () => void][] = [
    [MessageCircle, 'osMsg', a.close],
    [SendHorizontal, 'osSend', a.close],
    [Copy, 'osCopy', a.copyFromOs],
    [and ? EllipsisVertical : Ellipsis, 'osMore', a.close],
  ]
  return (
    <>
      <div aria-hidden className="absolute inset-0 z-30 bg-black/30 backdrop-blur-sm" onClick={a.close} data-testid="scrim" />
      <div
        role="dialog"
        aria-modal
        aria-label={t('osShareCap')}
        className={cn(
          'absolute inset-x-0 bottom-0 z-31 pt-[16.38px] pb-[35.48px] text-foreground',
          and ? 'rounded-t-3xl bg-background' : 'rounded-t-[18px] bg-muted',
        )}
        data-testid="os-share-sheet"
      >
        <div className="flex items-center gap-[13.65px] border-b px-[19.1px] pb-[16.38px]">
          <div aria-hidden className="ph-fill size-[54.6px] flex-none rounded-[10.92px] bg-[url(/assets/ph-thumb1.webp)]" />
          <div className="flex min-w-0 flex-1 flex-col">
            <b className="text-sm leading-[20.3px] font-bold">{t('ogTitle')}</b>
            <span className="text-xs leading-[17.4px] text-muted-foreground">ringojam.app</span>
          </div>
          <Button variant="secondary" size="icon" className="rounded-full" aria-label={t('closeL')} onClick={a.close}>
            <X className="size-4!" />
          </Button>
        </div>
        <div className="flex justify-around px-[10.92px] pt-[19.1px] pb-[10.92px]">
          {apps.map(([Icon, k, fn]) => (
            <button key={k} type="button" className="flex w-[65.5px] flex-col items-center gap-[8.19px] text-xs leading-[17.4px]" onClick={fn} data-testid={`os-${k}`}>
              <i className={cn('grid size-[65.5px] place-items-center', and ? 'rounded-full bg-muted' : 'rounded-[16.38px] bg-background')}>
                <Icon className="size-[27.3px]" aria-hidden />
              </i>
              <span>{t(k)}</span>
            </button>
          ))}
        </div>
        <p className="pt-[8.19px] text-center text-xs leading-[17.4px] text-muted-foreground">{t('osShareCap')}</p>
      </div>
    </>
  )
}
