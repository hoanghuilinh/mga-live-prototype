'use client'
// Ảnh chờ khi chưa ai phát (waitHero của v2.29): nền ảnh chương trình làm mờ, nhãn OFF AIR, tiêu đề.
// Bản đầy đủ (màn dọc) có icon camera, dòng phụ và tên chương trình; bản gọn dùng cho màn ngang.
import { Video } from 'lucide-react'
import { tr } from '@/i18n/app'
import { usePhoneEnv } from '@/lib/sim/context'
import { cn } from '@/lib/utils'

export function WaitHero({ full, box, square }: { full: boolean; box: { x: number; y: number; w: number; h: number }; square?: boolean }) {
  const { lang } = usePhoneEnv()
  const t = (k: Parameters<typeof tr>[1]) => tr(lang, k)
  return (
    <div
      role="img"
      aria-label={t('waitTitle')}
      className={cn('dark absolute overflow-hidden bg-card text-foreground', square ? '' : full ? 'rounded-[22px]' : 'rounded-[18px]')}
      style={{ left: box.x, top: box.y, width: box.w, height: box.h }}
      data-testid="wait-hero"
    >
      <div aria-hidden className="ph-fill absolute -inset-[24.56px] scale-[1.08] bg-[url(/assets/ph-thumb1.webp)] blur-[21.83px] saturate-[1.1]" />
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(120% 85% at 50% 32%, color-mix(in oklab, var(--primary) 30%, transparent), color-mix(in oklab, var(--background) 88%, transparent) 72%)',
        }}
      />
      <div
        className={cn(
          'relative flex h-full flex-col items-center justify-center text-center',
          full ? 'gap-[13.65px] px-[30.02px] pt-[32.75px] pb-[87.33px]' : 'gap-[10.92px] p-[16.38px]',
        )}
      >
        <span className="inline-flex h-[30.02px] items-center gap-[8.19px] rounded-full border px-[13.65px] text-xs leading-[17.4px] font-bold tracking-[.1em]">
          <i aria-hidden className="block size-[8.19px] rounded-full bg-muted-foreground" />
          OFF AIR
        </span>
        {full && (
          <div className="mt-[8.19px] grid size-[79.15px] place-items-center rounded-full bg-white/12 shadow-[inset_0_0_0_1px_rgb(255_255_255/.18)]">
            <Video className="size-[35.46px]" strokeWidth={2} />
          </div>
        )}
        <b className={cn('leading-[1.35] font-bold', full ? 'text-2xl' : 'text-lg')}>{t('waitTitle')}</b>
        {full && <span className="max-w-[300.21px] text-base leading-[1.65] text-white/78">{t('waitSubArtist')}</span>}
      </div>
      {full && (
        <div className="absolute inset-x-[21.83px] bottom-[19.1px] flex flex-col gap-[2.73px] text-left text-sm leading-[20.3px] font-semibold text-white/85">
          <span>{t('prog1')}</span>
          <small className="text-xs leading-[17.4px] font-medium text-white/55">{t('prog1d')}</small>
        </div>
      )}
    </div>
  )
}
