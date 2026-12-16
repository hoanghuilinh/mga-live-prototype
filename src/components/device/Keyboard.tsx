'use client'
// Bàn phím mô phỏng (kbHTML của v2.29): luôn sáng (docs/01 3c.6), cao 253.8 pt; iPhone phím có bóng, Android phím bo 8 và nút gửi bo tròn.
// Phím nhận pointerdown và chặn mặc định để ô nhập không mất focus.
import { ArrowBigUp, Delete } from 'lucide-react'
import type { ReactNode } from 'react'
import { tr } from '@/i18n/app'
import { usePhoneEnv } from '@/lib/sim/context'
import { cn } from '@/lib/utils'

export const KB_H = 253.81
/** Bàn phím khi nằm ngang thấp hơn, chừa lề hai bên (v2.29). */
export const KB_H_LAND = 174.67
export const kbHeight = (land: boolean) => (land ? KB_H_LAND : KB_H)
const ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm']
const ICON = { width: 19.1, height: 19.1 }

type Props = { onKey: (k: string) => void; onSend: () => void; canSend: boolean }

export function Keyboard({ onKey, onSend, canSend }: Props) {
  const { lang, dev, land } = usePhoneEnv()
  const and = dev === 'android'
  const key = (k: string | null, child: ReactNode, kind: 'k' | 'w' | 'sp' | 'go' = 'k', extra?: string) => (
    <i
      key={(k ?? '') + kind + String(child)}
      data-k={k ?? undefined}
      onPointerDown={(e) => {
        e.preventDefault()
        if (kind === 'go') onSend()
        else if (k) onKey(k)
      }}
      className={cn(
        'grid place-items-center not-italic text-foreground',
        land ? 'h-[35.48px]' : 'h-[43.67px]',
        and ? 'rounded-[8px]' : 'rounded-[6px] shadow-[0_1px_0_rgb(0_0_0/.3)]',
        kind === 'k' && cn(land ? 'flex-[0_0_60.04px]' : 'flex-[0_0_33.43px]', 'bg-background text-xl'),
        kind === 'w' && cn(land ? 'flex-[0_0_95.52px]' : 'flex-[0_0_54.58px]', 'text-sm', and ? 'bg-[color-mix(in_oklab,var(--foreground)_18%,var(--background))]' : 'bg-[color-mix(in_oklab,var(--foreground)_25%,var(--background))]'),
        kind === 'sp' && 'flex-auto bg-background text-base',
        kind === 'go' &&
          cn(
            land ? 'flex-[0_0_122.81px]' : 'flex-[0_0_79.15px]',
            'cursor-pointer text-sm',
            and && 'rounded-[18px]',
            canSend ? 'bg-primary text-primary-foreground' : 'bg-muted! text-muted-foreground!',
          ),
        extra,
      )}
    >
      {child}
    </i>
  )
  return (
    <div
      aria-hidden
      data-testid="keyboard"
      className={cn(
        'absolute inset-x-0 bottom-0 z-[13] flex flex-col select-none',
        land ? 'gap-[5.46px] px-[81.88px] pt-[4.09px] pb-[13.65px]' : 'gap-[9.55px] px-[4.09px] pt-[5.46px] pb-[35.48px]',
        and ? 'bg-[color-mix(in_oklab,var(--foreground)_8%,var(--background))]' : 'bg-[color-mix(in_oklab,var(--foreground)_12%,var(--background))]',
      )}
      style={{ height: kbHeight(land) }}
    >
      {ROWS.map((r, i) => (
        <div key={r} className="flex min-w-0 justify-center gap-[5.46px]">
          {i === 2 && key(null, <ArrowBigUp style={ICON} />, 'w')}
          {[...r].map((c) => key(c, c))}
          {i === 2 && key('bs', <Delete style={ICON} />, 'w')}
        </div>
      ))}
      <div className="flex justify-center gap-[5.46px]">
        {key(null, tr(lang, 'kbMode'), 'w')}
        {key(' ', tr(lang, 'kbSpace'), 'sp')}
        {key(null, tr(lang, 'kbSend'), 'go')}
      </div>
    </div>
  )
}
