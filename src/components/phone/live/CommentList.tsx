'use client'
// Bình luận trên màn live (commentsHTML của v2.29). Tách riêng để bình luận mới chỉ vẽ lại danh sách,
// không làm ô nhập và bàn phím chạy lại hiệu ứng (bài học v2.26).
import { Info, LogOut, Pin, Users, Video } from 'lucide-react'
import { CMS } from '@/data/live-sample'
import { displayName, tr, type AppKey } from '@/i18n/app'
import { usePhoneEnv, useSim } from '@/lib/sim/context'
import type { Comment } from '@/lib/sim/types'
import type { Lang } from '@/lib/url-state'
import { cn } from '@/lib/utils'

export function commentText(c: Comment, lang: Lang) {
  if (c.sys) return tr(lang, c.key as AppKey, c.arg ?? '')
  return c.text ?? (c.tx ? c.tx[lang] : CMS[lang][c.k ?? 0])
}

const SYS_ICON = { exit: LogOut, cam: Video, info: Info, users: Users }

/** Bấm được bằng chuột và bàn phím (Enter, Space) mà vẫn giữ dòng chữ chảy như văn bản. */
const tap = (fn?: () => void) =>
  fn
    ? {
        role: 'button' as const,
        tabIndex: 0,
        onClick: fn,
        onKeyDown: (e: React.KeyboardEvent) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            fn()
          }
        },
      }
    : {}
const ROW = 'rounded-[8px] px-[4.09px] py-[5px] -mx-[4.09px] text-[15px] leading-5'

type Props = {
  style: React.CSSProperties
  className?: string
  onComment?: (id: number) => void
  onPinned?: () => void
  /** Lăn lên trong danh sách (D16): dừng tự cuộn, đếm bình luận mới. */
  onScrollUp?: () => void
}

export function CommentList({ style, className, onComment, onPinned, onScrollUp }: Props) {
  const { lang, land } = usePhoneEnv()
  const comments = useSim((s) => s.comments)
  const hidden = useSim((s) => s.hidden)
  const muted = useSim((s) => s.mutedUsers)
  const pinned = useSim((s) => s.pinned)
  // D16: đang đọc bình luận cũ thì danh sách đứng yên ở bình luận cuối đã thấy. Chỉ màn dọc (có nút 新着コメント);
  // màn ngang không có nút đó nên luôn chạy như v2.29.
  const freezeAt = useSim((s) => s.cmFreeze)
  const freeze = land ? null : freezeAt
  const av = useSim((s) => s.cmAv)
  const list = comments
    .filter((c) => !hidden.includes(c.id) && !(c.name && muted.includes(c.name)) && (freeze == null || c.id <= freeze))
    .slice(-12)

  return (
    <div
      className={cn('absolute z-4 flex flex-col gap-[6.82px] overflow-hidden', className)}
      style={style}
      data-testid="comments"
      data-frozen={freeze != null || undefined}
      onWheel={onScrollUp && !land ? (e) => e.deltaY < 0 && onScrollUp() : undefined}
    >
      {pinned && (
        <div
          className={cn('mb-1.5 flex min-h-11 flex-none items-center gap-2 rounded-[18px] bg-white/12 px-3 py-2', onPinned && 'cursor-pointer')}
          data-testid="pinbox"
          {...tap(onPinned)}
        >
          <Pin className="size-4 flex-none fill-current text-ring" aria-hidden />
          <div className="text-[15px] leading-5">
            <b className="mr-[5px] font-bold">{displayName(pinned.name ?? '', lang)}</b>
            {commentText(pinned, lang)}
          </div>
        </div>
      )}
      <div className="flex min-h-0 flex-1 flex-col justify-end overflow-hidden [mask-image:linear-gradient(to_bottom,transparent_0,rgb(0_0_0/.35)_19.1px,#000_60.04px)]">
        {!list.length && !pinned && <div className={cn(ROW, 'text-white opacity-60')}>{tr(lang, 'noComments')}</div>}
        {list.map((c) => {
          if (c.sys) {
            const Icon = SYS_ICON[c.icon ?? 'info']
            return (
              <div key={c.id} role="status" className={cn(ROW, 'flex items-center gap-1.5 text-foreground/62')} data-testid="sys-row">
                <Icon className="flex-none" style={{ width: 17.74, height: 17.74 }} aria-hidden />
                <span>{commentText(c, lang)}</span>
              </div>
            )
          }
          return (
            <div
              key={c.id}
              className={cn(ROW, 'text-white [text-shadow:0_1px_2.73px_rgb(0_0_0/.6)]', onComment && 'cursor-pointer')}
              data-testid="comment"
              data-cid={c.id}
              data-hit="row"
              {...tap(onComment && (() => onComment(c.id)))}
            >
              {av ? (
                // P26: avatar trước tên (m-cav của v2.29), chữ xuống dòng thẳng hàng sau avatar.
                <span className="flex items-start gap-1.5">
                  <i
                    aria-hidden
                    className="ph-fill mt-px block size-[27.3px] flex-none rounded-full bg-muted"
                    style={{ backgroundImage: `url(/assets/ph-av-${(c.name ?? '').toLowerCase()}.webp)` }}
                    data-testid="cm-avatar"
                  />
                  <span>
                    <Body c={c} lang={lang} />
                  </span>
                </span>
              ) : (
                <Body c={c} lang={lang} />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

/** Nhãn ARTIST / GUEST, tên và nội dung một bình luận. */
function Body({ c, lang }: { c: Comment; lang: Lang }) {
  return (
    <>
      {c.artist ? (
        <span className="mr-[5.46px] inline-block rounded-[6px] bg-white px-[5.46px] align-[1px] text-xs font-bold text-black [text-shadow:none]">
          {tr(lang, 'artistTag')}
        </span>
      ) : c.guest ? (
        <span className="mr-[5.46px] inline-block rounded-[6px] bg-primary px-[5.46px] align-[1px] text-xs font-bold text-primary-foreground [text-shadow:none]">
          GUEST
        </span>
      ) : null}
      <b className="mr-[6.82px] font-bold opacity-72">{displayName(c.name ?? '', lang)}</b>
      {commentText(c, lang)}
    </>
  )
}
