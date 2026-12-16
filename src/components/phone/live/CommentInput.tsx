'use client'
// Ô nhập bình luận dưới màn live (inputBar của v2.29). Tách khỏi CommentList để bình luận mới không vẽ lại ô nhập (v2.26).
// Gõ chữ thì hiện nút ghim (nghệ sĩ) và nút gửi; bàn phím mở thì ẩn các nút khác, ô nhập và bình luận dời lên trên bàn phím.
import { Pin, SendHorizontal, TriangleAlert } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'
import { Alert, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { kbHeight } from '@/components/device/Keyboard'
import { tr } from '@/i18n/app'
import { commentActions, SLOW_MS } from '@/lib/sim/actions'
import { usePhoneEnv, useSim, useSimApi } from '@/lib/sim/context'
import { cn } from '@/lib/utils'
import { GlassButton } from '../parts/GlassButton'

export const KB_MOVE = 'motion-safe:transition-transform motion-safe:duration-[220ms] motion-safe:ease-[cubic-bezier(.2,.8,.2,1)]'

export function CommentInput({ extra, pin }: { extra?: ReactNode; pin?: boolean }) {
  const { lang, land } = usePhoneEnv()
  const api = useSimApi()
  const a = commentActions(api, lang)
  const draft = useSim((x) => x.draft)
  const kb = useSim((x) => x.kb)
  const err = useSim((x) => x.cmtErr)
  const pinNext = useSim((x) => x.pinNext)
  // P2: slow mode, fan vừa gửi thì nút gửi hiện số giây còn lại (đồng hồ của store nhảy mỗi giây).
  const slowFan = useSim((x) => x.role === 'fan' && x.slow)
  const cool = useSim((x) => (x.role === 'fan' && x.slow && x.lastSent ? Math.max(0, Math.ceil((SLOW_MS - (x.now - x.lastSent)) / 1000)) : 0))
  const ref = useRef<HTMLInputElement>(null)
  const has = !!draft.trim()

  // Bấm ra ngoài ô nhập và bàn phím, hoặc Esc: đóng bàn phím.
  useEffect(() => {
    if (!kb) return
    const down = (e: PointerEvent) => {
      const t = e.target as Element
      if (t.closest?.('[data-kbzone]')) return
      ref.current?.blur()
      api.set({ kb: false })
    }
    const esc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || api.get().overlay) return
      ref.current?.blur()
      api.set({ kb: false })
    }
    document.addEventListener('pointerdown', down, true)
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('pointerdown', down, true)
      document.removeEventListener('keydown', esc)
    }
  }, [kb, api])

  return (
    <form
      data-kbzone
      data-testid="comment-form"
      className={cn(
        'absolute flex items-center',
        // Màn ngang: ô nhập nằm đáy cột bình luận bên phải (.lform của v2.29).
        land ? 'right-[19.1px] bottom-[19.1px] w-[251.08px] gap-[8.19px]' : 'inset-x-0 bottom-0 h-[84.6px] gap-[10.92px] px-4 pb-[19.1px]',
        kb ? 'z-12' : 'z-6',
        KB_MOVE,
      )}
      style={{ transform: kb ? `translateY(${-kbHeight(land)}px)` : undefined }}
      onSubmit={(e) => {
        e.preventDefault()
        a.submit()
      }}
    >
      {err && (
        <Alert variant="destructive" className={cn('absolute bottom-full mb-[8.19px] w-auto', land ? 'inset-x-0' : 'inset-x-4')} data-testid="comment-error">
          <TriangleAlert style={{ width: 17.74, height: 17.74 }} />
          <AlertTitle className="text-base leading-[22px]">{err}</AlertTitle>
        </Alert>
      )}
      <input
        ref={ref}
        className="h-11 min-w-0 flex-1 rounded-[22px] border border-transparent bg-white/7.5 px-3 py-1 text-base text-foreground outline-none placeholder:text-muted-foreground focus:border-white/40 aria-invalid:border-destructive"
        placeholder={tr(lang, pin && pinNext ? 'pinPh' : slowFan && !land ? 'slowPh' : 'comment')}
        aria-label={tr(lang, 'comment')}
        aria-invalid={!!err || undefined}
        autoComplete="off"
        maxLength={100}
        enterKeyHint="send"
        value={draft}
        onChange={(e) => a.setDraft(e.target.value)}
        onFocus={a.openKb}
        data-testid="comment-input"
      />
      {draft.length >= 80 && (
        <span aria-live="polite" className="pointer-events-none absolute right-[87.33px] bottom-[30.02px] text-[11.6px] text-muted-foreground">
          {draft.length}/100
        </span>
      )}
      {pin && has && (
        <GlassButton
          type="button"
          aria-label={tr(lang, 'pinMine')}
          aria-pressed={pinNext}
          onClick={a.pinToggle}
          data-testid="pin-toggle"
          className={cn(pinNext && 'border-white bg-white text-black backdrop-blur-none hover:bg-white hover:text-black dark:bg-white dark:hover:bg-white [&_svg]:fill-current')}
        >
          <Pin />
        </GlassButton>
      )}
      {has && (
        <Button
          type="submit"
          size="icon"
          disabled={cool > 0}
          className={cn('rounded-full motion-safe:animate-[send-in_.16s_ease-out]', cool > 0 && 'bg-foreground/20 text-base font-bold text-foreground disabled:opacity-100')}
          aria-label={cool > 0 ? tr(lang, 'slowT', cool) : tr(lang, 'sendL')}
          data-testid="send"
          data-cd={cool || undefined}
        >
          {cool > 0 ? cool : <SendHorizontal />}
        </Button>
      )}
      {!kb && extra}
    </form>
  )
}
