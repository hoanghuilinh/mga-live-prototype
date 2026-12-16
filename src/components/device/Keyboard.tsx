'use client'
// Bàn phím mô phỏng (kbHTML của v2.29): luôn sáng (docs/01 3c.6), cao 253.8 pt; iPhone phím có bóng, Android phím bo 8 và nút gửi bo tròn.
// Phím nhận pointerdown và chặn mặc định để ô nhập không mất focus.
import { ArrowBigUp, Delete } from 'lucide-react'
import type { ReactNode } from 'react'
import { tr } from '@/i18n/app'
import { usePhoneEnv } from '@/lib/sim/context'
import { cn } from '@/lib/utils'

export const KB_H = 253.81
const ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm']
const ICON = { width: 19.1, height: 19.1 }

type Props = { onKey: (k: string) => void; onSend: () => void; canSend: boolean }

export function Keyboard({ onKey, onSend, canSend }: Props) {
  const { lang, dev } = usePhoneEnv()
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
        'grid h-[43.67px] place-items-center not-italic text-foreground',
        and ? 'rounded-[8px]' : 'rounded-[6px] shadow-[0_1px_0_rgb(0_0_0/.3)]',
        kind === 'k' && 'flex-[0_0_33.43px] bg-background text-xl',
        kind === 'w' && cn('flex-[0_0_54.58px] text-sm', and ? 'bg-[color-mix(in_oklab,var(--foreground)_18%,var(--background))]' : 'bg-[color-mix(in_oklab,var(--foreground)_25%,var(--background))]'),
        kind === 'sp' && 'flex-auto bg-background text-base',
        kind === 'go' &&
          cn(
            'flex-[0_0_79.15px] cursor-pointer text-sm',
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
        'absolute inset-x-0 bottom-0 z-[13] flex flex-col gap-[9.55px] px-[4.09px] pt-[5.46px] pb-[35.48px] select-none',
        and ? 'bg-[color-mix(in_oklab,var(--foreground)_8%,var(--background))]' : 'bg-[color-mix(in_oklab,var(--foreground)_12%,var(--background))]',
      )}
      style={{ height: KB_H }}
    >
      {ROWS.map((r, i) => (
        <div key={r} className="flex justify-center gap-[5.46px]">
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
