import { cn } from '@/lib/utils'

/** Hàng avatar chồng nhau (thẻ live P12, dòng người đang phát P21). Ảnh từ public/assets/ph-av-*.webp. */
export function Avatars({ names, step, border, className }: { names: string[]; step: number; border: number; className?: string }) {
  return (
    <span className={cn('flex items-center', className)} aria-hidden>
      {names.map((n, i) => (
        <i
          key={n}
          className="ph-fill inline-block size-[27.29px] shrink-0 rounded-full border-background bg-muted"
          style={{ marginLeft: i ? step - 27.29 : 0, borderWidth: border, backgroundImage: `url(/assets/ph-av-${n.toLowerCase()}.webp)` }}
        />
      ))}
    </span>
  )
}
