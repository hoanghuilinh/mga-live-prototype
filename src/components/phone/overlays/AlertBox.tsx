'use client'
// Hộp thoại giữa màn (dlg của v2.29, AlertDialog): rộng 320, đệm 24, 2 nút chia đều một hàng (docs/01 3c.3).
import { useEffect, useId, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { Lines } from '../parts/Lines'

export type AlertBtn = { label: string; onClick: () => void; kind?: 'primary' | 'outline' | 'destructive' }

export function AlertBox({ title, message, buttons }: { title?: string; message: string; buttons: AlertBtn[] }) {
  const id = useId()
  const main = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    // Nút chính nhận focus khi mở nhưng không hiện viền focus (v2.12).
    main.current?.focus({ preventScroll: true, focusVisible: false } as FocusOptions)
  }, [])
  const mainIdx = Math.max(0, buttons.findIndex((b) => b.kind !== 'outline'))
  return (
    <div className="absolute inset-0 z-40 grid place-items-center bg-black/30 backdrop-blur-sm" data-testid="alert">
      <div
        role="alertdialog"
        aria-modal
        aria-labelledby={title ? `${id}t` : `${id}m`}
        aria-describedby={title ? `${id}m` : undefined}
        className="w-80 rounded-[26px] bg-background p-6 text-foreground"
      >
        <header className="flex flex-col gap-1.5 text-center">
          {title && (
            <h2 id={`${id}t`} className="text-[17px] leading-[22px] font-semibold">
              {title}
            </h2>
          )}
          <p id={`${id}m`} className={cn(title ? 'text-sm leading-5 text-muted-foreground' : 'text-base leading-[22px]')}>
            <Lines text={message} />
          </p>
        </header>
        <footer className="mt-6 grid gap-2" style={{ gridTemplateColumns: `repeat(${buttons.length > 2 ? 1 : buttons.length}, 1fr)` }}>
          {buttons.map((b, i) => (
            <Button
              key={b.label}
              ref={i === mainIdx ? main : undefined}
              variant={b.kind === 'outline' ? 'outline' : b.kind === 'destructive' ? 'destructive' : 'default'}
              onClick={b.onClick}
            >
              {b.label}
            </Button>
          ))}
        </footer>
      </div>
    </div>
  )
}
