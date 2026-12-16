'use client'
// Dòng hành động trong sheet (item của v2.29): chạy hết bề ngang, lề 16, icon 16, chữ 16 đậm vừa, cao 52 (docs/01 3c.9).
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

type Props = {
  icon?: ReactNode
  title: ReactNode
  desc?: ReactNode
  onClick?: () => void
  destructive?: boolean
  disabled?: boolean
  testId?: string
  /** Phần cuối dòng (công tắc), luôn sát lề phải. */
  end?: ReactNode
  /** Dòng bật/tắt: role switch + aria-checked. */
  checked?: boolean
}

export function SheetItem({ icon, title, desc, onClick, destructive, disabled, testId, end, checked }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      role={checked !== undefined ? 'switch' : undefined}
      aria-checked={checked}
      data-testid={testId}
      className={cn(
        'flex w-full items-center gap-3.5 border border-transparent px-4 py-3.5 text-left outline-none hover:bg-muted/50 focus-visible:bg-muted/50 disabled:pointer-events-none disabled:opacity-50',
        destructive && 'text-destructive',
      )}
    >
      {icon && <span className={cn('shrink-0 [&_svg]:size-4', desc && 'translate-y-0.5 self-start')}>{icon}</span>}
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="text-base leading-[22px] font-medium">{title}</span>
        {desc && <span className="text-sm leading-5 text-muted-foreground">{desc}</span>}
      </span>
      {end}
    </button>
  )
}
