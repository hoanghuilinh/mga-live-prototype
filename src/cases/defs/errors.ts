// Case lỗi mạng trong buổi live (E1, E2, E6: set() của v2.29).
import { seed } from '@/lib/sim/live'
import { host as art, me, type SimState } from '@/lib/sim/types'
import type { CaseSetup } from '@/lib/sim/store'

const live = (s: SimState, hosts: SimState['hosts'], n: number) => {
  s.hosts = hosts
  s.screen = 'live'
  s.mode = 'camera'
  seed(s, n)
}

export const errorCases: Record<string, CaseSetup> = {
  /** App cũ: bấm 入場する hoặc 配信を開始する ở danh sách thì hiện ERR-004. */
  e4: {
    setup: (s) => {
      s.hosts = [art('Ren'), art('Kai')]
      s.oldApp = true
    },
  },
  /** Rớt mạng tạm: toast 再接続しています đếm 10 giây, lưới xám; hết giờ thì ERR-008. */
  e1: {
    setup: (s) => {
      live(s, [art('Ren'), art('Kai'), art('Sho'), me()], 5)
      s.net = 'temp'
      s.netLeft = 10
    },
  },
  /** Mất mạng hẳn: ERR-007, OK về danh sách. */
  e2: {
    setup: (s) => {
      live(s, [art('Ren'), me()], 5)
      s.overlay = 'err007'
      s.net = 'lost'
    },
  },
  /** Mạng yếu: nhãn 回線不安定 trên ô của Ren và của mình; 8 giây sau mạng của mình hồi phục. */
  e6: {
    setup: (s, later, set) => {
      live(s, [art('Ren', { weak: true }), art('Kai'), art('Sho'), me()], 5)
      s.selfWeak = true
      later(8000, () => set({ selfWeak: false }))
    },
  },
}
