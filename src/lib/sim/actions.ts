'use client'
// Hành động của điện thoại (A của v2.29). Mỗi hàm đọc/ghi qua set() và hẹn giờ qua later() của store.
import { tr } from '@/i18n/app'
import type { Sim } from './store'
import type { Lang } from '@/lib/url-state'

export function listActions(s: Sim, lang: Lang) {
  return {
    /** Thoát về app MGA: prototype báo bằng toast (v2.21). */
    listExit: () => s.showToast(tr(lang, 'listExitT'), { icon: 'x' }),
    /** Tải lại: khung xương khoảng 1,6 giây; có mạng lại (E8); D23 tải xong vẫn trống. */
    listRetry: () => {
      s.set({ net: 'ok', listState: 'loading' })
      s.later(1600, () => s.set((x) => ({ listState: x.listAfter })))
    },
    join: () => {
      if (s.oldApp) return s.set({ overlay: 'err004' })
      if (!s.p2 && s.role === 'fan' && !s.hosts.length) return s.set({ overlay: 'noLive' })
      s.set({ screen: s.role === 'artist' ? 'viewer' : 'fanWatch' })
    },
    golive: () => {
      if (s.oldApp) return s.set({ overlay: 'err004' })
      s.set({ screen: 'prep' })
    },
  }
}
