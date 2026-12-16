// Case mời fan và quản lý khách (C2 đến C5, P16, P17: set() của v2.29).
import { seed, sysMsg } from '@/lib/sim/live'
import { gst, host as art, me, type SimState } from '@/lib/sim/types'
import type { CaseSetup } from '@/lib/sim/store'

const live = (s: SimState, hosts: SimState['hosts'], n: number) => {
  s.hosts = hosts
  s.screen = 'live'
  s.mode = 'camera'
  seed(s, n)
}

export const inviteCases: Record<string, CaseSetup> = {
  /** Bấm bình luận của nao: menu có ステージに招待. */
  c2: {
    setup: (s) => {
      live(s, [art('Ren'), art('Kai'), me()], 6)
      const c = s.comments.at(-1)!
      c.name = 'nao'
      s.overlay = 'cmenu'
      s.ov = { id: c.id }
    },
  },
  /** yuki đang phóng to, menu quản lý khách mở sẵn. */
  c3: {
    setup: (s) => {
      live(s, [art('Ren'), art('Kai'), gst('yuki'), gst('mika'), me()], 5)
      s.focus = 'g_yuki'
      s.overlay = 'tileMenu'
      s.ov = { id: 'g_yuki' }
    },
  },
  /** Lời mời gửi kei còn 6 giây (hết giờ thì huỷ, báo); mời nao thì nao từ chối. */
  c4: {
    setup: (s) => {
      live(s, [art('Ren'), art('Kai'), me()], 5)
      s.declineNames = ['nao']
      s.pending = [{ name: 'kei', left: 6 }]
    },
  },
  /** 3 giây sau yuki tự rời sân khấu: bỏ ô, dòng hệ thống. */
  c5: {
    setup: (s, later, set) => {
      live(s, [art('Ren'), art('Kai'), gst('yuki'), me()], 5)
      later(3000, () => set((x) => ({ hosts: x.hosts.filter((h) => h.name !== 'yuki'), comments: sysMsg(x as SimState, 'guestLeft', 'yuki', 'exit') })))
    },
  },
  /** Bảng 参加者, tab 視聴者. */
  p16: {
    setup: (s) => {
      live(s, [art('Ren'), art('Kai'), art('Sho'), gst('yuki'), me()], 5)
      s.guestsTotal = 1
      s.overlay = 'parts'
      s.tab = 'view'
    },
  },
  /** Tìm người xem theo tên: 'mi'. */
  p17: {
    setup: (s) => {
      live(s, [art('Ren'), art('Kai'), art('Sho'), me()], 8)
      s.overlay = 'parts'
      s.tab = 'view'
      s.vq = 'mi'
    },
  },
}
