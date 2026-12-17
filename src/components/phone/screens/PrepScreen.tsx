'use client'
// Màn chuẩn bị phát (scrPrep của v2.29): A2 đến A5, E3, E5, P21.
// Số đo theo v2.29 (pt = px): thanh trên top 62.75; cột nút phải top 128.3, rộng 87.3; bảng dưới sát mép, bo 26.
import { Check, Film, Mic, MicOff, RefreshCcw, Video, VideoOff, X } from 'lucide-react'
import type { ReactNode } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { displayName, tr, type AppKey } from '@/i18n/app'
import { prepActions } from '@/lib/sim/actions'
import { usePhoneEnv, useSim } from '@/lib/sim/context'
import type { SimState } from '@/lib/sim/types'
import { cn } from '@/lib/utils'
import { Sheet } from '../overlays/Sheet'
import { Avatars } from '../parts/Avatars'
import { GLASS } from '../parts/GlassButton'
import { Lines } from '../parts/Lines'
import { BackIcon } from '../parts/icons'

const FULL = ['ren', 'haru', 'kai']

export function PrepScreen() {
  const { lang } = usePhoneEnv()
  const s = useSim((x) => x)
  const a = prepActions(s)
  const t = (k: AppKey, ...v: (string | number)[]) => tr(lang, k, ...v)
  const others = s.hosts.filter((h) => !h.self)

  return (
    <div className="absolute inset-0" data-testid="screen-prep">
      {/* Phần tối: xem trước camera và điều khiển. Bảng dưới nằm ngoài để giữ light (docs/01 3c.6). */}
      <div className="dark absolute inset-0 bg-background text-foreground">
        <Preview s={s} t={t} lang={lang} onPerm={a.permOk} />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 z-4 h-[204.69px] bg-linear-to-b from-black/72 to-transparent">
          <div className="absolute top-[54.58px] right-0 h-[409.38px] w-[163.75px] bg-[radial-gradient(closest-side,rgb(0_0_0/.55),transparent)]" />
        </div>
        {s.perm && s.cam && !s.mic && (
          <Badge variant="secondary" className="absolute top-[123.8px] left-[16.4px] z-6" data-testid="pv-chip">
            <MicOff data-icon="inline-start" />
            {t('videoOnlyHint')}
          </Badge>
        )}
        <div className="absolute inset-x-4 z-5 flex items-center gap-[10.9px]" style={{ top: 62.75, height: 44 }}>
          <Button variant="outline" size="icon" className={cn('rounded-full', GLASS)} aria-label={t('toList')} onClick={a.toList}>
            <BackIcon />
          </Button>
          <h1 className="min-w-0 flex-1 truncate text-lg font-medium">{t('prep')}</h1>
        </div>
        {s.perm && (
          <div className="absolute z-5 flex w-[87.33px] flex-col items-center gap-[16.4px]" style={{ top: 128.3, right: 15.97 }} data-testid="rail">
            <RailItem label={t('flip')} dim={!s.cam} onClick={a.flip}>
              <RefreshCcw />
            </RailItem>
            <RailItem label={s.cam ? t('camera') : t('camOff')} pressed={s.cam} onClick={a.cam}>
              {s.cam ? <Video /> : <VideoOff />}
            </RailItem>
            <RailItem label={s.mic ? t('mic') : t('micOff')} pressed={s.mic} onClick={a.mic}>
              {s.mic ? <Mic /> : <MicOff />}
            </RailItem>
          </div>
        )}
      </div>

      <Sheet label={t('prep')} collapse={{ min: s.prepMin, set: a.setPrepMin, toggle: a.prepToggle }} testId="prep-sheet">
        {s.prepMin ? (
          <div className="flex items-center justify-center gap-[6.82px] px-[19.1px] pt-[2.73px] pb-[5.46px] text-xs text-muted-foreground [&_svg]:size-[16.37px]">
            {s.p2 && (
              <>
                <Check />
                {t('thumb')}
                <span>·</span>
              </>
            )}
            {s.cover ? <Check /> : <Film />}
            {s.cover ? t('cover') : t('noCoverShort')}
          </div>
        ) : (
          <section className="flex flex-col">
            {s.p2 && (
              <Row
                media={<div className={cn('ph-fill h-[51.8px] w-[90.1px] rounded-[8px]', '')} style={{ backgroundImage: `url(/assets/${s.thumbMine ? s.thumbC : 'ph-thumb1'}.webp)` }} />}
                title={t('thumb')}
                desc={s.thumbMine ? t('thumbMine') : t('thumbSub')}
                action={
                  s.owner && (
                    <Button variant="outline" size="sm" onClick={a.thumbEdit}>
                      {t('changeCover')}
                    </Button>
                  )
                }
              />
            )}
            <CoverRow s={s} t={t} onPick={a.pickCover} onRemove={a.removeCover} />
            {s.p2 && (
              <div className="flex items-center gap-1.5 px-4 py-[8.19px]" data-testid="now-live">
                {others.length ? (
                  <>
                    <Avatars names={others.slice(0, 3).map((h) => h.name)} step={19.6} border={2} />
                    <span className="ml-1 text-sm text-muted-foreground">
                      {t('nowLive', others.length)}: {others.map((h) => displayName(h.name, lang)).join(', ')}
                    </span>
                  </>
                ) : (
                  <span className="text-sm text-muted-foreground">{t('nobodyLive')}</span>
                )}
              </div>
            )}
          </section>
        )}
        <footer className="px-4 py-4">
          <Button size="lg" className="w-full" disabled={!s.perm} onClick={a.stream}>
            {t('stream')}
          </Button>
        </footer>
      </Sheet>
    </div>
  )
}

/** Xem trước: camera trước/sau, camera tắt (音声のみ), chưa cấp quyền (thay ERR-002). */
function Preview({ s, t, lang, onPerm }: { s: SimState; t: (k: AppKey) => string; lang: 'ja' | 'en'; onPerm: () => void }) {
  if (!s.perm)
    return (
      <div className="absolute inset-0 flex flex-col items-center gap-3.5 bg-card px-[35.48px] pt-[204.69px] text-center" data-testid="preview-perm">
        <VideoOff className="text-muted-foreground" style={{ width: 40.94, height: 40.94 }} />
        <p className="text-base text-muted-foreground">
          <Lines text={t('permInline')} />
        </p>
        <Button variant="secondary" onClick={onPerm}>
          {t('toSettings')}
        </Button>
      </div>
    )
  if (!s.cam)
    return (
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-background px-[114.63px] pb-[341.15px]" data-testid="preview-camoff">
        {s.p2 ? (
          <b className="text-3xl font-medium">{displayName(s.me, lang)}</b>
        ) : (
          <VideoOff className="text-muted-foreground" style={{ width: 40.94, height: 40.94 }} />
        )}
        <Badge variant="secondary">
          {s.mic ? <VideoOff data-icon="inline-start" /> : <MicOff data-icon="inline-start" />}
          {s.mic ? t('audioOnlyHint') : t('avOffHint')}
        </Badge>
        {!s.mic && <span className="text-center text-xs text-muted-foreground">{t('avOffSub')}</span>}
      </div>
    )
  const k = s.me.toLowerCase()
  const img = s.front ? (FULL.includes(k) ? `ph-full-${k}` : `ph-${k}`) : 'ph-rear'
  return <div className="ph-fill absolute inset-0" style={{ backgroundImage: `url(/assets/${img}.webp)` }} data-testid="preview-cam" data-img={img} />
}

/** Một nút của cột điều khiển: nút kính mờ 44 và nhãn chữ 12 (thao tác rủi ro nên có chữ, UI-07). */
function RailItem({ label, pressed, dim, onClick, children }: { label: string; pressed?: boolean; dim?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      aria-disabled={dim || undefined}
      onClick={onClick}
      className={cn('group/rail flex w-full flex-col items-center gap-[5.46px] text-white outline-none', dim && 'opacity-40')}
    >
      <span className={cn('inline-flex size-11 items-center justify-center rounded-full border group-focus-visible/rail:ring-3 group-focus-visible/rail:ring-ring/50', GLASS)}>
        {children}
      </span>
      <span className="text-xs leading-[1.2] font-semibold whitespace-nowrap [text-shadow:0_1px_4.09px_rgb(0_0_0/.75),0_0_1px_rgb(0_0_0/.6)]">{label}</span>
    </button>
  )
}

/** Dòng trong bảng: chạy hết bề ngang, nội dung ở lề 16, nút cuối dòng sát lề phải (docs/01 3c.9, v2.19). */
function Row({ media, title, desc, action }: { media: ReactNode; title: string; desc: string; action?: ReactNode }) {
  return (
    <div className="flex w-full items-center gap-3.5 border-y border-transparent px-4 py-3.5" data-testid="prep-row">
      {/* Như ItemMedia của shadcn khi có mô tả: bám trên, dịch xuống 2 pt. */}
      <div className="shrink-0 translate-y-0.5 self-start">{media}</div>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <h3 className="text-base leading-[22px] font-medium">{title}</h3>
        <p className="line-clamp-3 text-sm leading-5 text-muted-foreground">{desc}</p>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}

function CoverRow({ s, t, onPick, onRemove }: { s: SimState; t: (k: AppKey) => string; onPick: () => void; onRemove: () => void }) {
  const set = (
    <Button variant="outline" size="sm" onClick={onPick}>
      {s.cover ? t('changeCover') : t('set')}
    </Button>
  )
  if (!s.cover)
    return (
      <Row
        media={
          <div className="hatch grid size-[90.1px] place-items-center rounded-[8px] text-muted-foreground" data-testid="cover-empty">
            <Film style={{ width: 24.56, height: 24.56 }} />
          </div>
        }
        title={t('cover')}
        desc={t('noCover')}
        action={set}
      />
    )
  return (
    <Row
      media={
        <span className="relative block size-[90.1px]" data-testid="cover-set">
          <span className="ph-fill relative block size-full overflow-hidden rounded-[8px]" style={{ backgroundImage: `url(/assets/${s.coverC}.webp)` }} role="img" aria-label={t('cover')}>
            {s.coverC === 'ph-cover' && <video className="absolute inset-0 size-full object-cover" src="/assets/cover.mp4" muted loop autoPlay playsInline aria-hidden />}
            {s.coverKind === 'video' && <span className="absolute right-[4.09px] bottom-[2.73px] text-xs text-white">0:04</span>}
          </span>
          {/* Nút X tròn ở góc ảnh (v2.10): nhìn thấy 24, vùng bấm 44. */}
          <button type="button" aria-label={t('remove')} onClick={onRemove} className="absolute -top-[18px] -right-[18px] z-2 grid size-11 place-items-center">
            <span className="grid size-6 place-items-center rounded-full border-2 border-background bg-foreground text-background">
              <X style={{ width: 16.37, height: 16.37 }} />
            </span>
          </button>
        </span>
      }
      title={t('cover')}
      desc={t('coverSub')}
      action={set}
    />
  )
}
