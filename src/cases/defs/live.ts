// Case màn live của nghệ sĩ (set() của v2.29).
import { seed, sysMsg } from '@/lib/sim/live'
import { gst, host as art, me, type SimState } from '@/lib/sim/types'
import type { CaseSetup } from '@/lib/sim/store'

const live = (s: SimState, hosts: SimState['hosts'], n: number) => {
  s.hosts = hosts
  s.screen = 'live'
  s.mode = 'camera'
  seed(s, n)
}

const shoJoins: CaseSetup = {
  setup: (s, later, set) => {
    live(s, [art('Ren'), art('Kai'), me()], 5)
    later(3000, () => set((x) => ({ hosts: [...x.hosts, art('Sho')], comments: sysMsg(x as SimState, 'hostJoined', 'Sho', 'cam') })))
  },
}
const endConfirm: CaseSetup = {
  setup: (s) => {
    live(s, [art('Ren'), art('Kai'), me()], 5)
    s.overlay = 'endConfirm'
    s.guestsTotal = 6
  },
}
const solo: CaseSetup = { setup: (s) => live(s, [me()], 3) }

export const liveCases: Record<string, CaseSetup> = {
  a6: {
    setup: (s) => {
      live(s, [art('Ren'), art('Kai'), me({ cover: true })], 5)
      s.cover = true
      s.mode = 'cover'
      s.coverStart = Date.now() - 134000
    },
  },
  a7: solo,
  a12: endConfirm,
  p15: endConfirm,
  p14: solo,
  a8: {
    setup: (s) => {
      live(s, [art('Ren'), art('Kai', { mic: false }), art('Sho', { cam: false }), me()], 6)
      s.pinned = { id: -1, name: 'Haru', tx: { ja: 'このあと新曲やります！', en: 'New song coming up next!' }, artist: true }
    },
  },
  a9: {
    setup: (s) => {
      live(s, [art('Ren'), art('Kai'), art('Sho'), art('Mei'), gst('yuki'), gst('mika', { mic: false }), me()], 6)
      s.guestsTotal = 2
    },
  },
  a10: {
    setup: (s) => {
      live(s, [art('Ren'), art('Kai'), art('Sora'), art('Mei'), art('Sho'), gst('yuki'), gst('mika'), gst('sora'), gst('kei'), me()], 5)
      s.guestsTotal = 4
    },
  },
  a11: {
    setup: (s, later, set) => {
      live(s, [art('Ren', { bg: true }), art('Kai'), art('Sho'), me()], 5)
      later(6000, () => set((x) => ({ hosts: x.hosts.map((h) => (h.name === 'Ren' ? { ...h, bg: false } : h)) })))
    },
  },
  a13: {
    setup: (s, later, set) => {
      live(s, [art('Ren'), art('Kai'), art('Sho'), me()], 5)
      later(3000, () => set((x) => ({ hosts: x.hosts.filter((h) => h.name !== 'Ren'), comments: sysMsg(x as SimState, 'hostLeft', 'Ren', 'exit') })))
    },
  },
  a14: shoJoins,
  p13: shoJoins,
  a15: {
    setup: (s, later, set) => {
      live(s, [art('Ren'), art('Kai', { nov: true }), art('Sho'), me()], 5)
      later(4000, () => set((x) => ({ hosts: x.hosts.map((h) => (h.name === 'Kai' ? { ...h, nov: false } : h)) })))
    },
  },
  a16: {
    setup: (s) =>
      live(
        s,
        [art('Ren', { featured: true }), art('Kai'), art('Sora'), art('Mei'), art('Sho'), art('Hana'), art('Momo'), gst('yuki'), gst('mika', { mic: false }), gst('ringo'), gst('nao'), me()],
        6,
      ),
  },
}
