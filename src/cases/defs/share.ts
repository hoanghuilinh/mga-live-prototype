// Case chia sẻ ảnh, video trong buổi live (A17 đến A20, E7: set() của v2.29).
import { seed } from '@/lib/sim/live'
import { host as art, me, MEDIA, type SimState } from '@/lib/sim/types'
import type { CaseSetup } from '@/lib/sim/store'

const live = (s: SimState) => {
  s.hosts = [art('Ren'), art('Kai'), art('Sho'), me()]
  s.screen = 'live'
  s.mode = 'camera'
  seed(s, 6)
}

export const shareCases: Record<string, CaseSetup> = {
  /** Mở thư viện ảnh. */
  a17: { setup: (s) => (live(s), (s.overlay = 'mediaPick')) },
  /** Xem trước video, tiếng video bật. */
  a18: {
    setup: (s) => {
      live(s)
      s.pick = { ...MEDIA[1], audio: true }
      s.overlay = 'mediaPrev'
    },
  },
  /** Mình đang chia sẻ video có tiếng: mic khoá tắt, viên 00:19. */
  a19: {
    setup: (s) => {
      live(s)
      s.share = { by: s.me, kind: 'video', c: 'ph-cover', playing: true, audio: true, start: Date.now() - 19000, prevMic: true }
      s.mic = false
    },
  },
  /** Ren đang chia sẻ ảnh: mình bấm chọn ảnh thì báo lý do. */
  a20: {
    setup: (s) => {
      live(s)
      s.share = { by: 'Ren', kind: 'photo', c: 'ph-thumb2', playing: false, audio: false, start: Date.now() - 42000 }
    },
  },
  /** File không chia sẻ được. */
  e7: { setup: (s) => (live(s), (s.overlay = 'fileErr')) },
}
