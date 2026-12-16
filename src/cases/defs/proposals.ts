// Đề xuất phase 2 (set() của v2.29): slow mode P1, P2; đuổi P3, P4; chặn P5; fan báo cáo P6;
// yêu cầu lên sân khấu P7 đến P10; bình luận bị chặn vì từ không phù hợp P19.
import { tr } from '@/i18n/app'
import { seed } from '@/lib/sim/live'
import { gst, host as art, me, REQ, type SimState } from '@/lib/sim/types'
import type { CaseSetup } from '@/lib/sim/store'

/** Nghệ sĩ đang phát, menu của bình luận fan đầu tiên đang mở. */
const artMenu = (prop: SimState['prop']): CaseSetup => ({
  setup: (s) => {
    s.prop = prop
    s.hosts = [art('Ren'), art('Kai'), me()]
    s.screen = 'live'
    s.mode = 'camera'
    seed(s, 6)
    s.ov = { id: s.comments.find((c) => !c.artist && !c.sys)!.id }
    s.overlay = 'cmenu'
  },
})
const trio = () => [art('Haru', { featured: true }), art('Ren'), art('Kai')]
const watch = (s: SimState, prop: SimState['prop'], hosts = trio(), n = 6) => {
  s.prop = prop
  s.role = 'fan'
  s.hosts = hosts
  s.screen = 'fanWatch'
  seed(s, n)
}

export const proposalCases: Record<string, CaseSetup> = {
  p1: artMenu('slow'),
  p2: {
    setup: (s) => {
      watch(s, 'slow', trio(), 7)
      s.slow = true
    },
  },
  p3: artMenu('kick'),
  // P4: khoảng 2,5 giây sau fan bị đưa ra khỏi buổi live.
  p4: {
    setup: (s, later, set) => {
      watch(s, 'kick')
      later(2500, () => set({ overlay: 'kickedFan' }))
    },
  },
  p5: artMenu('block'),
  p6: {
    setup: (s) => {
      watch(s, 'fanReport', trio(), 7)
      s.ov = { id: s.comments.at(-1)!.id }
      s.overlay = 'fmenu'
    },
  },
  // P7: bảng 参加者 mở ở tab リクエスト, 3 yêu cầu đang chờ.
  p7: {
    setup: (s) => {
      s.prop = 'req'
      s.hosts = [art('Ren'), art('Kai'), art('Sho'), gst('yuki'), me()]
      s.screen = 'live'
      s.mode = 'camera'
      s.requestsOpen = true
      s.requests = REQ.map((r) => ({ ...r }))
      s.guestsTotal = 1
      seed(s, 5)
      s.overlay = 'parts'
      s.tab = 'req'
    },
  },
  // P8: vừa gửi yêu cầu; khoảng 4 giây sau nghệ sĩ gửi lời mời.
  p8: {
    setup: (s, later, set) => {
      watch(s, 'req')
      s.requestsOpen = true
      s.fanReq = true
      later(4000, () =>
        set((x) => (x.fanReq && x.screen === 'fanWatch' && !x.overlay ? { overlay: 'fanInvite', fanInvLeft: 30 } : {})),
      )
    },
  },
  // P9: đang chờ thì nghệ sĩ tắt nhận yêu cầu: nút biến mất, toast giải thích.
  p9: {
    setup: (s, later, set, lang) => {
      watch(s, 'req', [art('Ren', { featured: true }), art('Haru')])
      s.requestsOpen = true
      s.fanReq = true
      later(3000, () => {
        const id = 900500
        set({ requestsOpen: false, fanReq: false, toast: { id, text: tr(lang, 'reqClosed'), icon: 'info' } })
        later(4000, () => set((x) => (x.toast?.id === id ? { toast: null } : {})))
      })
    },
  },
  p10: {
    setup: (s) => {
      watch(s, 'req', [
        art('Haru', { featured: true }),
        art('Ren'),
        art('Kai'),
        art('Mei'),
        art('Sho'),
        art('Hana'),
        art('Momo'),
        gst('yuki'),
        gst('mika', { mic: false }),
        gst('ringo'),
        gst('nao'),
        art('Taku'),
      ])
      s.requestsOpen = true
    },
  },
  // P19: gửi câu có từ không phù hợp: lỗi đỏ ngay trên ô nhập, chữ vẫn giữ để sửa.
  p19: {
    setup: (s, _l, _s, lang) => {
      watch(s, null)
      s.draft = 'バカじゃないの'
      s.cmtErr = tr(lang, 'ngT')
    },
  },
}
