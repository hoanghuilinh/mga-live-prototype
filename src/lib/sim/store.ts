'use client'
// Store mô phỏng: mỗi lần mở case (hoặc やり直す) tạo store mới, mọi hẹn giờ đi qua later() và bị huỷ khi đổi case.
import { createStore } from 'zustand/vanilla'
import { strCtx } from '@/i18n/app-strings'
import { liveLoops } from './live'
import { fresh, type SimState, type Toast } from './types'
import type { Lang } from '@/lib/url-state'

export type Sim = SimState & {
  set: (patch: Partial<SimState> | ((s: SimState) => Partial<SimState>)) => void
  later: (ms: number, fn: () => void) => void
  /** Trạng thái mới nhất (dùng trong hẹn giờ, nơi biến của lần vẽ trước đã cũ). */
  get: () => Sim
  showToast: (text: string, o?: Omit<Toast, 'id' | 'text'> & { ms?: number }) => void
  /** Bắt đầu các nhịp chạy nền (gọi trong effect của Phone, để store tạo thừa không chạy hẹn giờ). */
  start: () => void
  dispose: () => void
}

export type CaseSetup = { setup: (s: SimState, later: Sim['later'], set: Sim['set'], lang: Lang) => void }

export function createSim(p2: boolean, def?: CaseSetup, lang: Lang = 'ja', opt: SimState['opt'] = null) {
  // Một trang chỉ có một điện thoại (F4 dùng iframe riêng), nên chuỗi theo phase đọc từ case đang mở.
  strCtx.p2 = p2
  const timers = new Set<ReturnType<typeof setTimeout>>()
  const loops = new Set<ReturnType<typeof setInterval>>()
  let toastSeq = 0
  // Hẹn giờ do setup() của case đặt: chỉ chạy khi start(). StrictMode (dev) gọi start, dispose, start;
  // giữ danh sách để lần start sau đặt lại, không mất kịch bản của case.
  const pending: [number, () => void][] = []
  let started = false
  const store = createStore<Sim>()((setState, get) => ({
    ...fresh(p2),
    get,
    set: (patch) => setState((s) => (typeof patch === 'function' ? patch(s) : patch)),
    later: (ms, fn) => {
      if (!started) {
        pending.push([ms, fn])
        return
      }
      const id = setTimeout(() => {
        timers.delete(id)
        fn()
      }, ms)
      timers.add(id)
    },
    showToast: (text, { ms, ...o } = {}) => {
      const t: Toast = { id: ++toastSeq, text, ...o }
      setState({ toast: t })
      get().later(ms ?? 2800, () => {
        if (get().toast?.id === t.id) setState({ toast: null })
      })
    },
    start: () => {
      if (started) return
      started = true
      pending.forEach(([ms, fn]) => get().later(ms, fn))
      liveLoops(
        get,
        (p) => setState(p),
        (ms, fn) => loops.add(setInterval(fn, ms)),
        (name) => get().showToast('', { tk: { key: 'noAnswer', arg: name }, icon: 'clock' }),
      )
    },
    dispose: () => {
      timers.forEach(clearTimeout)
      timers.clear()
      loops.forEach(clearInterval)
      loops.clear()
      started = false
    },
  }))
  if (def) {
    const s = { ...fresh(p2) }
    const { later, set } = store.getState()
    def.setup(s, later, set, lang)
    store.setState({ ...s, opt })
  }
  if (!def) store.setState({ opt })
  return store
}

export type SimStore = ReturnType<typeof createSim>
