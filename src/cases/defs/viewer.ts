// Case màn xem của nghệ sĩ (B1 đến B3, P18: set() của v2.29).
import { seed } from '@/lib/sim/live'
import { gst, host as art, type SimState } from '@/lib/sim/types'
import type { CaseSetup } from '@/lib/sim/store'

const view = (s: SimState, hosts: SimState['hosts']) => {
  s.hosts = hosts
  s.screen = 'viewer'
  if (hosts.length) seed(s, 6)
}

/** Sân khấu đủ 12 người: 配信に参加 bị khoá, khung lý do (phase 2 thêm nút báo khi có chỗ). */
const full: CaseSetup = {
  setup: (s) =>
    view(s, [
      art('Ren', { featured: true }),
      art('Kai'),
      art('Sora'),
      art('Mei'),
      art('Sho'),
      art('Hana'),
      art('Momo'),
      gst('yuki'),
      gst('mika', { mic: false }),
      gst('ringo'),
      gst('nao'),
      art('Taku'),
    ]),
}

export const viewerCases: Record<string, CaseSetup> = {
  b1: { setup: (s) => view(s, [art('Ren'), art('Kai'), art('Sho'), art('Mei')]) },
  b2: { setup: (s) => view(s, []) },
  b3: full,
  p18: full,
}
