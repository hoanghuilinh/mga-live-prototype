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

/** Lên sóng (goLiveNow của v2.29): thêm mình vào danh sách người phát, sang màn live (Đợt 3). */
function goLiveNow(s: Sim) {
  s.set((x) => ({
    hosts: [...x.hosts.filter((h) => !h.self), { id: 'a_' + x.me.toLowerCase(), name: x.me, mic: x.mic, cam: x.cam, self: true }],
    mode: x.cover ? 'cover' : 'camera',
    screen: 'live',
    overlay: null,
  }))
}

export function prepActions(s: Sim) {
  const stream = () => {
    s.set({ overlay: 'loading' })
    s.later(1100, () => (s.get().failStream ? s.set({ overlay: 'err001' }) : goLiveNow(s)))
  }
  return {
    toList: () => s.set((x) => ({ screen: 'list', overlay: null, net: 'ok', hosts: x.role === 'fan' ? x.hosts.filter((h) => !h.self) : x.hosts })),
    stream,
    /** 再試行: lần thử lại thành công (E3). */
    retry: () => {
      s.set({ failStream: false })
      stream()
    },
    close: () => s.set({ overlay: null }),
    cam: () => s.set((x) => ({ cam: !x.cam })),
    mic: () => s.set((x) => ({ mic: !x.mic })),
    /** Đổi camera trước/sau: không có tác dụng khi camera tắt. */
    flip: () => s.set((x) => (x.cam ? { front: !x.front } : {})),
    permOk: () => s.set({ perm: true }),
    pickCover: () => s.set({ overlay: 'coverSheet' }),
    pickRoll: () => {
      s.set({ overlay: 'loading' })
      s.later(900, () => (s.get().failVideo ? s.set({ overlay: 'err006' }) : s.set({ cover: true, overlay: null })))
    },
    removeCover: () => s.set({ overlay: 'removeCover' }),
    removeCoverOk: () => s.set({ cover: false, overlay: null }),
    thumbEdit: () => s.set({ overlay: 'thumbSheet' }),
    thumbRoll: () => {
      s.set({ overlay: 'loading' })
      s.later(700, () => s.set({ thumbMine: true, overlay: null }))
    },
    thumbReset: () => s.set({ thumbMine: false, overlay: null }),
    prepToggle: () => s.set((x) => ({ prepMin: !x.prepMin })),
    setPrepMin: (v: boolean) => s.set({ prepMin: v }),
  }
}
