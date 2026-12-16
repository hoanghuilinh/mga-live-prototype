'use client'
// Sheet đáy sát mép (docs/01 3c.7): bo 2 góc trên, chừa vùng thanh home 34 pt, thanh nắm kéo xuống để đóng hoặc thu gọn.
import { useRef, type ReactNode } from 'react'
import { usePhoneEnv } from '@/lib/sim/context'
import { cn } from '@/lib/utils'

type Props = {
  label: string
  children: ReactNode
  /** Sheet nằm sẵn trong màn (màn chuẩn bị): không lớp phủ, kéo xuống thì thu gọn thay vì đóng. */
  collapse?: { min: boolean; set: (v: boolean) => void; toggle: () => void }
  onClose?: () => void
  className?: string
  testId?: string
}

export function Sheet({ label, children, collapse, onClose, className, testId }: Props) {
  // Ngang: sheet cách mép trên 16 pt (v2.16), phần thân tự cuộn, nút cuối sheet luôn thấy.
  const { land } = usePhoneEnv()
  const ref = useRef<HTMLDivElement>(null)
  const drag = useRef<{ y: number; dy: number; z: number } | null>(null)

  const down = (e: React.PointerEvent) => {
    const el = ref.current!
    // Trang có thể thu nhỏ máy bằng CSS zoom: đổi px màn hình sang pt của máy.
    const z = el.getBoundingClientRect().width / el.offsetWidth || 1
    drag.current = { y: e.clientY, dy: 0, z }
    el.style.transition = 'none'
    ;(e.target as HTMLElement).setPointerCapture?.(e.pointerId)
  }
  const move = (e: React.PointerEvent) => {
    const d = drag.current
    if (!d) return
    const dy = (e.clientY - d.y) / d.z
    if (collapse?.min) {
      if (dy < -30) {
        drag.current = null
        collapse.set(false)
      }
      return
    }
    d.dy = Math.max(0, dy)
    ref.current!.style.transform = `translateY(${d.dy}px)`
  }
  const up = () => {
    const d = drag.current
    drag.current = null
    const el = ref.current!
    if (!d) return
    if (collapse) {
      el.style.transition = ''
      el.style.transform = ''
      if (d.dy < 6) collapse.toggle()
      else if (d.dy > 40 && !collapse.min) collapse.set(true)
      return
    }
    if (d.dy > 70) onClose?.()
    else {
      el.style.transition = 'transform .2s ease-out'
      el.style.transform = ''
    }
  }

  return (
    <>
      {!collapse && <div aria-hidden className="absolute inset-0 z-30 bg-black/30 backdrop-blur-sm" onClick={onClose} data-testid="scrim" />}
      <div
        ref={ref}
        role="dialog"
        aria-modal={!collapse || undefined}
        aria-label={label}
        data-testid={testId}
        className={cn(
          'absolute inset-x-0 bottom-0 flex flex-col',
          land ? 'max-h-[calc(100%-16px)]' : 'max-h-full',
          ' rounded-t-[26px] bg-background pt-4 pb-[34px] text-foreground',
          collapse ? 'z-10' : 'z-31 motion-safe:animate-[sheet-in_.32s_cubic-bezier(.2,.8,.2,1)]',
          className,
        )}
      >
        <div
          role="button"
          tabIndex={0}
          aria-label={collapse ? (collapse.min ? 'Expand' : 'Collapse') : label}
          aria-expanded={collapse ? !collapse.min : undefined}
          data-testid="grab"
          className="relative mx-auto mb-2 h-1.5 w-[100px] flex-none cursor-grab touch-none rounded-full bg-muted before:absolute before:top-1/2 before:left-1/2 before:h-11 before:w-full before:-translate-1/2 before:content-['']"
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          onKeyDown={(e) => {
            if (collapse && (e.key === 'Enter' || e.key === ' ')) {
              e.preventDefault()
              collapse.toggle()
            }
          }}
        />
        {children}
      </div>
    </>
  )
}
