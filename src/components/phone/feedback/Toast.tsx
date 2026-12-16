'use client'
import { Ban, Flag, Hand, UserX, LoaderCircle, Clock, TriangleAlert, Image as ImageIcon, Check, EyeOff, Info, Mic, MicOff, SendHorizontal, Video, VideoOff, Wifi, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useSim, usePhoneEnv } from '@/lib/sim/context'
import type { ToastIcon } from '@/lib/sim/types'
import { tr, type AppKey } from '@/i18n/app'

const ICONS: Record<ToastIcon, typeof Check> = {
  x: X,
  check: Check,
  cam: Video,
  camoff: VideoOff,
  mic: Mic,
  micoff: MicOff,
  eyeslash: EyeOff,
  send: SendHorizontal,
  info: Info,
  wifi: Wifi,
  image: ImageIcon,
  clock: Clock,
  warn: TriangleAlert,
  kick: UserX,
  ban: Ban,
  flag: Flag,
  hand: Hand,
}

/** Toast ở trên cùng, ngay dưới thanh trạng thái (v2.00; nội dung theo docs/01 mục 3c.10). Có thể kèm dòng phụ và nút (元に戻す). */
export function ToastHost() {
  const toast = useSim((s) => s.toast)
  const netLeft = useSim((s) => (s.net === 'temp' && s.screen === 'live' ? s.netLeft : null))
  const { land, lang } = usePhoneEnv()
  const pos = land ? { top: 19.1, left: 245.63, right: 122.81 } : { top: 62.75, left: 16, right: 16 }
  // E1: rớt mạng tạm, toast đứng yên (không tự tắt) đếm ngược 10 giây, không chặn thao tác.
  if (netLeft !== null)
    return (
      <div className="pointer-events-none absolute z-30" style={pos}>
        <div role="status" data-testid="reconnecting" className="flex items-center gap-3 rounded-[18px] border bg-popover p-4 text-popover-foreground shadow-lg">
          <span className="grid size-4 shrink-0 place-items-center">
            <LoaderCircle className="size-[22.3px] max-w-none shrink-0 motion-safe:animate-spin" />
          </span>
          <div className="flex-1">
            <p className="text-base leading-[22px] font-medium">{tr(lang, 'reconnecting')}</p>
            <p className="mt-1 text-sm leading-5 text-muted-foreground" data-testid="net-left">
              {tr(lang, 'reconnectingSub', netLeft)}
            </p>
          </div>
        </div>
      </div>
    )
  if (!toast) return null
  const Icon = ICONS[toast.icon ?? 'check']
  return (
    <div className="pointer-events-none absolute z-45" style={pos}>
      <div
        key={toast.id}
        role="status"
        aria-live="polite"
        data-testid="toast"
        className="flex items-center gap-3 rounded-[18px] border bg-popover p-4 text-popover-foreground shadow-lg motion-safe:animate-[toast-in_240ms_ease-out]"
      >
        <Icon className="size-4 shrink-0" />
        <div className="flex-1">
          <p className="text-base leading-[22px] font-medium">{toast.tk ? tr(lang, toast.tk.key as AppKey, toast.tk.arg ?? '') : toast.text}</p>
          {toast.sub && <p className="text-xs leading-[22px] font-medium text-muted-foreground">{toast.sub}</p>}
        </div>
        {toast.action && (
          <Button variant="outline" size="sm" className="pointer-events-auto shrink-0" onClick={toast.action.run} data-testid="toast-action">
            {toast.action.label}
          </Button>
        )}
      </div>
    </div>
  )
}
