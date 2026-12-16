'use client'
// Hành động của fan (A của v2.29, phần fan): màn xem, bình luận đang đọc dở, lời mời lên sân khấu, sân khấu, chia sẻ, cửa sổ nhỏ.
import { tr } from '@/i18n/app'
import type { Lang } from '@/lib/url-state'
import { prepActions } from './actions'
import type { Sim } from './store'
import { host } from './types'

export function fanActions(s: Sim, lang: Lang) {
  const p = prepActions(s)
  return {
    toList: p.toList,
    close: p.close,
    /** D16: lăn lên đọc bình luận cũ, danh sách đứng yên, bình luận mới đếm trên nút. */
    cmPause: () =>
      s.set((x) => (x.cmFreeze != null || x.role !== 'fan' || !x.comments.length ? {} : { cmFreeze: x.comments.at(-1)!.id })),
    /** Bấm 新着コメント: về bình luận mới nhất. */
    cmResume: () => s.set({ cmFreeze: null }),

    // Lời mời lên sân khấu (D4, D14)
    /** Công tắc camera trong lời mời: đã từ chối quyền thì báo lý do (camDenied). */
    invCam: () => {
      if (s.get().camDenied) return s.showToast(tr(lang, 'camDenied'), { icon: 'camoff', ms: 3500 })
      p.cam()
    },
    mic: p.mic,
    flip: p.flip,
    /** 参加する: lên sân khấu với camera, mic đã chọn. */
    accept: () =>
      s.set((x) => ({
        overlay: null,
        hosts: [...x.hosts.filter((h) => !h.self), { ...host(x.fanMe, { guest: true }), self: true }],
        screen: 'fanStage',
        focus: null,
        kb: false,
        fanReq: false,
      })),
    /** 今回は辞退する, hoặc hết 30 giây. */
    decline: () => s.set({ overlay: null, fanReq: false }),
    /** D14: hộp thoại quyền của hệ điều hành. */
    permAllow: () => s.set({ camDenied: false, cam: true, overlay: 'fanInvite' }),
    permDeny: () => s.set({ camDenied: true, cam: false, overlay: 'fanInvite' }),
    /** 設定へ: prototype thay cho mở Cài đặt của máy. */
    toSettings: () => s.showToast(tr(lang, 'toSettings'), { icon: 'info' }),

    // Trên sân khấu (D5, D6, D13)
    leave: () => s.set({ overlay: 'leaveConfirm' }),
    /** Rời sân khấu: về màn xem, camera và mic của fan tắt ngay (mic trở về mặc định cho lần sau). */
    leaveOk: () => s.set((x) => ({ overlay: null, hosts: x.hosts.filter((h) => !h.self), screen: 'fanWatch', focus: null, mic: true })),
    tile: (id: string) => s.set((x) => ({ focus: x.focus === id ? null : id })),

    // Đề xuất phase 2: báo cáo bình luận (P6), xin lên sân khấu (P8 đến P10)
    /** P6: chạm bình luận của người khác mở menu 通報する. */
    cmenu: (id: number) => {
      const x = s.get()
      const c = x.comments.find((y) => y.id === id)
      if (x.prop !== 'fanReport' || !c || c.sys || c.name === x.fanMe) return
      s.set({ overlay: 'fmenu', ov: { id } })
    },
    /** 通報する: vận hành xem xét; trên màn không có dấu vết nên báo bằng toast. */
    reportC: () => {
      s.set({ overlay: null })
      s.showToast(tr(lang, 'reportedT'), { icon: 'flag' })
    },
    /** リクエスト: nút thành リクエスト中… 取り消す; khoảng 4 giây sau nghệ sĩ gửi lời mời (prototype). */
    request: () => {
      const on = !s.get().fanReq
      s.set({ fanReq: on })
      if (on)
        s.later(4000, () => {
          const x = s.get()
          if (x.fanReq && x.screen === 'fanWatch' && !x.overlay) s.set({ overlay: 'fanInvite', fanInvLeft: 30 })
        })
    },

    // Chia sẻ buổi live (P22, phase 2)
    share: () => s.get().p2 && s.set({ overlay: 'share' }),
    /** リンクをコピー: nút đổi thành コピーしました tại chỗ khoảng 1,8 giây. */
    copyLink: () => {
      s.set({ copied: true })
      s.later(1800, () => s.set({ copied: false }))
    },
    osShare: () => s.set({ overlay: 'osShare' }),
    copyFromOs: () => {
      s.set({ overlay: null })
      s.showToast(tr(lang, 'copied'), { icon: 'check' })
    },

    // Cửa sổ nhỏ (P25)
    pipOpen: () => s.set({ screen: 'fanWatch', pipGone: false }),
    pipClose: () => s.set({ pipGone: true }),
  }
}
