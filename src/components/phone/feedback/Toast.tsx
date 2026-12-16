'use client'
import { Check, X } from 'lucide-react'
import { useSim, usePhoneEnv } from '@/lib/sim/context'

/** Toast ở trên cùng, ngay dưới thanh trạng thái (v2.00; nội dung theo docs/01 mục 3c.10). */
export function ToastHost() {
  const toast = useSim((s) => s.toast)
  const { land } = usePhoneEnv()
  if (!toast) return null
  const Icon = toast.icon === 'x' ? X : Check
  return (
    <div className="pointer-events-none absolute inset-x-4 z-45" style={{ top: land ? 14 : 62.75 }}>
      <div
        key={toast.id}
        role="status"
        aria-live="polite"
        data-testid="toast"
        className="flex items-center gap-3 rounded-[18px] border bg-popover p-4 text-popover-foreground shadow-lg motion-safe:animate-[toast-in_240ms_ease-out]"
      >
        <Icon className="size-4 shrink-0" />
        <p className="flex-1 text-base leading-[22px] font-medium">{toast.text}</p>
      </div>
    </div>
  )
}
