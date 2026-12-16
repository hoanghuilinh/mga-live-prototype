'use client'
// Hành động của fan (A của v2.29, phần fan): màn xem, bình luận đang đọc dở, chia sẻ, sân khấu.
import type { Sim } from './store'
import type { Lang } from '@/lib/url-state'
import { prepActions } from './actions'

export function fanActions(s: Sim, lang: Lang) {
  const p = prepActions(s)
  void lang
  return {
    toList: p.toList,
    close: p.close,
    /** D16: lăn lên đọc bình luận cũ, danh sách đứng yên, bình luận mới đếm trên nút. */
    cmPause: () =>
      s.set((x) => (x.cmFreeze != null || x.role !== 'fan' || !x.comments.length ? {} : { cmFreeze: x.comments.at(-1)!.id })),
    /** Bấm 新着コメント: về bình luận mới nhất. */
    cmResume: () => s.set({ cmFreeze: null }),
    /** P22: chia sẻ buổi live (phase 2). */
    share: () => s.get().p2 && s.set({ overlay: 'share' }),
  }
}
