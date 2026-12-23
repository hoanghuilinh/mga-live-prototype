// Case màn xem của fan (D2, D7, D8, D11, D12, D16, D17, D21, P11, P20, P23, P24, P26: set() của v2.29).
import { seed } from '@/lib/sim/live'
import { gst, host as art, type SimState } from '@/lib/sim/types'
import type { CaseSetup, Sim } from '@/lib/sim/store'
import { tr } from '@/i18n/app'
import type { ToastIcon } from '@/lib/sim/types'

/** Toast do hẹn giờ của case tạo, tự ẩn sau ms. */
const toastLater = (later: Sim['later'], set: Sim['set'], text: string, icon: ToastIcon, ms: number) => {
  const id = 900000 + Math.floor(Math.random() * 1000)
  set({ toast: { id, text, icon } })
  later(ms, () => set((x) => (x.toast?.id === id ? { toast: null } : {})))
}
/** Fan (ringo) đang ở trên sân khấu cùng các nghệ sĩ. */
const stage = (s: SimState, names: string[]) => {
  s.role = 'fan'
  s.hosts = [...names.map((n) => art(n)), { ...gst('ringo'), self: true }]
  s.screen = 'fanStage'
  seed(s, 5)
}

const watch = (s: SimState, hosts: SimState['hosts'], n = 6) => {
  s.role = 'fan'
  s.hosts = hosts
  s.screen = 'fanWatch'
  if (n) seed(s, n)
}
const trio = () => [art('Haru', { featured: true }), art('Ren'), art('Kai')]
/** Nghệ sĩ 若井滉斗 đang chia sẻ video có tiếng từ 25 giây trước (D21, P11). */
const sharing = (feat: boolean): CaseSetup => ({
  setup: (s) => {
    watch(s, trio())
    s.share = { by: 'Haru', kind: 'video', c: 'ph-cover', playing: true, audio: true, feat, start: Date.now() - 25000 }
  },
})

export const fanCases: Record<string, CaseSetup> = {
  d2: { setup: (s) => watch(s, [art('Haru', { featured: true }), art('Ren'), art('Kai'), gst('yuki')], 7) },
  // D7: phase 1 chưa ai phát thì chỉ báo bằng hộp thoại ở danh sách live.
  d7: {
    setup: (s) => {
      s.role = 'fan'
      s.screen = 'list'
      s.overlay = 'noLive'
    },
  },
  d8: {
    setup: (s) => {
      watch(s, [art('Ren', { featured: true }), art('Haru')], 5)
      s.overlay = 'progEnded'
    },
  },
  d11: {
    setup: (s, later, set) => {
      watch(s, trio(), 0)
      s.joining = true
      later(2200, () =>
        set((x) => {
          const y = { ...x }
          seed(y, 6)
          return { joining: false, comments: y.comments }
        }),
      )
    },
  },
  d12: {
    setup: (s, later, set) => {
      watch(s, trio())
      s.buffering = true
      later(4000, () => set({ buffering: false }))
    },
  },
  // D16: đang đọc bình luận cũ, đã có 3 bình luận mới.
  d16: {
    setup: (s) => {
      watch(s, trio(), 12)
      s.cmFreeze = s.comments.at(-4)!.id
    },
  },
  d17: {
    setup: (s, _l, _s, lang) => {
      watch(s, trio())
      s.kb = true
      s.draft = lang === 'en' ? 'So good!' : '最高すぎる！'
    },
  },
  // D4: lời mời lên sân khấu, đếm 30 giây.
  d4: {
    setup: (s) => {
      watch(s, trio())
      s.overlay = 'fanInvite'
      s.fanInvLeft = 30
    },
  },
  d5: { setup: (s) => stage(s, ['Ren', 'Haru', 'Kai']) },
  // D6: nghệ sĩ tắt mic của fan sau 2,5 giây.
  d6: {
    setup: (s, later, set, lang) => {
      stage(s, ['Ren', 'Haru'])
      later(2500, () => {
        set({ mic: false })
        toastLater(later, set, tr(lang, 'hostMutedYou'), 'micoff', 4000)
      })
    },
  },
  // D13: nghệ sĩ mời fan rời sân khấu sau 3 giây.
  d13: {
    setup: (s, later, set, lang) => {
      stage(s, ['Ren', 'Haru', 'Kai'])
      later(3000, () => {
        set((x) => ({ hosts: x.hosts.filter((h) => !h.self), screen: 'fanWatch' }))
        toastLater(later, set, tr(lang, 'removedYou'), 'info', 4500)
      })
    },
  },
  // D14: bật camera ở lời mời thì hệ điều hành hỏi quyền.
  d14: {
    setup: (s) => {
      watch(s, trio())
      s.overlay = 'osPerm'
      s.fanInvLeft = 30
    },
  },
  p22: {
    setup: (s) => {
      watch(s, trio())
      s.overlay = 'share'
    },
  },
  p25: {
    setup: (s) => {
      watch(s, [art('Ren'), art('Kai'), art('Sho')], 4)
      s.screen = 'pip'
    },
  },
  d21: sharing(false),
  p11: sharing(true),
  p20: {
    setup: (s) => {
      watch(s, [], 0)
      s.linkEnded = true
    },
  },
  // P23: chưa ai phát, 8 giây sau nghệ sĩ bắt đầu và màn tự chuyển sang hình ghép.
  p23: {
    setup: (s, later, set) => {
      watch(s, [], 0)
      later(8000, () =>
        set((x) => {
          const y = { ...x }
          seed(y, 3)
          return { hosts: [art('Ren', { featured: true }), art('Haru')], comments: y.comments }
        }),
      )
    },
  },
  p24: {
    setup: (s) => {
      watch(s, [art('Ren'), art('Kai'), art('Sho')])
      s.react = true
    },
  },
  p26: {
    setup: (s) => {
      watch(s, [art('Ren'), art('Kai'), art('Sho')])
      s.cmAv = true
      // Nghệ sĩ đang nhận yêu cầu (v3.28): có nút ステージ参加をリクエスト, bấm là sang P8 đúng như Toàn cảnh luồng.
      s.prop = 'req'
      s.requestsOpen = true
    },
  },
}
