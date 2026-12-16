// Dữ liệu và vòng lặp của màn live (seed, addComment, sysMsg và các setInterval trong v2.29).
import { CMS, FANS } from '@/data/live-sample'
import type { Comment, SimState } from './types'

export function addComment(s: Pick<SimState, 'comments'>, o: Omit<Comment, 'id'>): Comment[] {
  const id = (s.comments.at(-1)?.id ?? 0) + 1
  const list = [...s.comments, { id, ...o }]
  return list.length > 60 ? list.slice(-60) : list
}

/** Bình luận có sẵn khi vào màn live (ít nhất 10 dòng). */
export function seed(s: SimState, n = 6) {
  n = Math.max(n, 10)
  for (let i = 0; i < n; i++) s.comments = addComment(s, { name: FANS[(i * 3 + 1) % FANS.length], k: i % CMS.ja.length })
}

/** Dòng hệ thống trong bình luận: sự kiện do người khác gây ra (v2.28). */
export const sysMsg = (s: SimState, key: string, arg: string, icon: Comment['icon']) => addComment(s, { sys: true, key, arg, icon })

/** Ngẫu nhiên có hạt giống cố định: ảnh chụp và test lặp lại được (bản cũ dùng Math.random). */
export function rng(seedNum = 1) {
  let a = seedNum
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Các nhịp của phiên live: người xem và đồng hồ mỗi giây, bình luận mới mỗi 2,3 giây, người đang nói mỗi 2,6 giây. */
export function liveLoops(
  get: () => SimState,
  set: (p: Partial<SimState>) => void,
  every: (ms: number, fn: () => void) => void,
  onNoAnswer?: (name: string) => void,
) {
  const r = rng(7)
  every(1000, () => {
    const s = get()
    const viewers = Math.max(0, s.viewers + Math.round(r() * 11 - 3))
    set({ now: Date.now(), viewers, peak: Math.max(s.peak, viewers) })
    // Đếm ngược 3, 2, 1 rồi chuyển từ video chờ sang camera (A6).
    if (s.overlay === 'countdown') {
      if (s.cd <= 1) set({ overlay: null, cd: 3, mode: 'camera', hosts: s.hosts.map((h) => (h.self ? { ...h, cover: false } : h)) })
      else set({ cd: s.cd - 1 })
    }
    // Lời mời đang chờ: đếm 30 giây, hết giờ thì huỷ và báo (C4).
    if (s.pending.length) {
      const gone = s.pending.filter((p) => p.left <= 1)
      set({ pending: s.pending.filter((p) => p.left > 1).map((p) => ({ ...p, left: p.left - 1 })) })
      gone.forEach((p) => onNoAnswer?.(p.name))
    }
    // Lời mời lên sân khấu (fan, D4): đếm 30 giây, hết giờ thì tự từ chối.
    if (s.overlay === 'fanInvite') set(s.fanInvLeft <= 1 ? { fanInvLeft: 0, overlay: null } : { fanInvLeft: s.fanInvLeft - 1 })
    // Rớt mạng tạm (E1): đếm 10 giây trên toast; hết giờ thì báo ERR-008.
    if (s.net === 'temp' && !s.overlay) set(s.netLeft <= 1 ? { netLeft: 0, overlay: 'err008' } : { netLeft: s.netLeft - 1 })
  })
  every(2300, () => {
    const s = get()
    const ok = (s.screen === 'live' && s.mode !== 'cover') || s.screen === 'viewer' || s.screen === 'fanWatch' || s.screen === 'fanStage'
    if (!ok || s.joining || !s.hosts.some((h) => !h.self || s.screen !== 'viewer') || s.overlay === 'progEnded' || s.net !== 'ok') return
    if (s.overlay && s.screen === 'fanWatch') return
    // Menu bình luận đang mở: vẫn đếm nhưng không đổi danh sách (bản cũ không vẽ lại).
    const cnt = s.cnt + Math.round(r() * 20 + 5)
    if (s.overlay === 'cmenu') return set({ cnt })
    set({ cnt, comments: addComment(s, { name: FANS[Math.floor(r() * FANS.length)], k: Math.floor(r() * CMS.ja.length) }) })
  })
  every(2600, () => {
    const s = get()
    const c = s.hosts.filter((h) => !h.bg && !h.cover && (h.self ? s.mic : h.mic))
    set({ talk: c.length ? c[Math.floor(r() * c.length)].id : null })
  })
}
