// Case màn danh sách live (setup giống set() của v2.29).
import { host } from '@/lib/sim/types'
import type { CaseSetup } from '@/lib/sim/store'

export const listCases: Record<string, CaseSetup> = {
  a1: { setup: (s) => void (s.hosts = [host('Ren'), host('Kai'), host('Sho')]) },
  p12: { setup: (s) => void (s.hosts = [host('Ren'), host('Kai'), host('Sho')]) },
  d1: {
    setup: (s) => {
      s.role = 'fan'
      s.hosts = [host('Haru', { featured: true }), host('Ren'), host('Kai')]
    },
  },
  d22: {
    setup: (s, later, set) => {
      s.role = 'fan'
      s.hosts = [host('Ren'), host('Kai'), host('Sho')]
      s.listState = 'loading'
      later(1600, () => set({ listState: null }))
    },
  },
  d23: {
    setup: (s) => {
      s.role = 'fan'
      s.listState = 'empty'
      s.listAfter = 'empty'
    },
  },
  e8: {
    setup: (s) => {
      s.role = 'fan'
      s.hosts = [host('Ren'), host('Kai'), host('Sho')]
      s.net = 'off'
      s.listState = 'offline'
    },
  },
}
