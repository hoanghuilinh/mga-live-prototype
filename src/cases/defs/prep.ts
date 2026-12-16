// Case màn chuẩn bị phát (set() của v2.29).
import { host } from '@/lib/sim/types'
import type { CaseSetup } from '@/lib/sim/store'

export const prepCases: Record<string, CaseSetup> = {
  a2: { setup: (s) => Object.assign(s, { hosts: [host('Ren'), host('Kai')], screen: 'prep' }) },
  p21: { setup: (s) => Object.assign(s, { hosts: [host('Ren'), host('Kai')], screen: 'prep' }) },
  a3: { setup: (s) => Object.assign(s, { hosts: [host('Ren')], screen: 'prep', cam: false }) },
  a4: { setup: (s) => Object.assign(s, { hosts: [host('Ren'), host('Kai')], screen: 'prep', overlay: 'coverSheet' }) },
  a5: { setup: (s) => Object.assign(s, { hosts: [host('Ren')], screen: 'prep', perm: false }) },
  e3: { setup: (s) => Object.assign(s, { hosts: [host('Ren')], screen: 'prep', failStream: true }) },
  e5: { setup: (s) => Object.assign(s, { hosts: [host('Ren')], screen: 'prep', failVideo: true }) },
}
