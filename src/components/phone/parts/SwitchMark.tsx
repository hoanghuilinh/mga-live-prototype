// Hình công tắc cuối dòng (tgl() của v2.29): chỉ để nhìn, cả dòng là role="switch". Luma: 44 × 20 trong điện thoại, viền 2.
import { cn } from '@/lib/utils'

export function SwitchMark({ on }: { on: boolean }) {
  return (
    <span
      aria-hidden
      data-testid="switch-mark"
      data-on={on || undefined}
      className={cn(
        'relative inline-block h-5 w-11 shrink-0 rounded-full border-2 transition-colors',
        on ? 'border-primary bg-primary' : 'border-input bg-input',
      )}
    >
      <span className={cn('absolute top-0 left-0 size-4 rounded-full bg-background shadow-sm transition-transform', on && 'translate-x-6')} />
    </span>
  )
}
