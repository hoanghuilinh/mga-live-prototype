import type { Lang } from '@/lib/url-state'

/** Màn tạm cho case chưa port (Đợt 2 trở đi thay bằng màn thật). Chữ theo ngôn ngữ app. */
export function PlaceholderScreen({ id, lang }: { id: string; lang: Lang }) {
  return (
    <div data-testid="placeholder-screen" className="flex h-full flex-col items-center justify-center gap-2 px-4 text-center">
      <p className="text-[13px] text-muted-foreground tabular-nums">{id.toUpperCase()}</p>
      <p className="text-base text-muted-foreground">
        {lang === 'ja' ? 'この画面は移行中です' : 'This screen is being migrated'}
      </p>
    </div>
  )
}
