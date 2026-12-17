'use client'
// Hành động của điện thoại (A của v2.29). Mỗi hàm đọc/ghi qua set() và hẹn giờ qua later() của store.
import { tr } from '@/i18n/app'
import { addComment, seed, sysMsg } from './live'
import type { Sim } from './store'
import { host, MEDIA, micLocked, myShare, slotsLeft, type Comment, type SimState } from './types'
import type { Lang } from '@/lib/url-state'

export function listActions(s: Sim, lang: Lang) {
  return {
    /** Thoát về app MGA: prototype báo bằng toast (v2.21). */
    listExit: () => s.showToast(tr(lang, 'listExitT'), { icon: 'x' }),
    /** Tải lại: khung xương khoảng 1,6 giây; có mạng lại (E8); D23 tải xong vẫn trống. */
    listRetry: () => {
      s.set({ net: 'ok', listState: 'loading' })
      s.later(1600, () => s.set((x) => ({ listState: x.listAfter })))
    },
    join: () => {
      if (s.oldApp) return s.set({ overlay: 'err004' })
      if (!s.p2 && s.role === 'fan' && !s.hosts.length) return s.set({ overlay: 'noLive' })
      // Vào xem: có sẵn bình luận (seed 6 của v2.29), lưới không phóng to ô nào.
      s.set((x) => {
        const y: SimState = { ...x }
        if (!y.comments.length) seed(y, 6)
        return { screen: x.role === 'artist' ? 'viewer' : 'fanWatch', focus: null, comments: y.comments }
      })
    },
    golive: () => {
      if (s.oldApp) return s.set({ overlay: 'err004' })
      s.set({ screen: 'prep' })
    },
  }
}

export function prepActions(s: Sim) {
  const stream = () => {
    // v3.06 (Linh chọn phương án A, /compare/standby-golive): đếm 3, 2, 1 có nút huỷ rồi lên sóng; vòng lặp mỗi giây trong live.ts.
    s.set({ overlay: 'countdown', cd: 3, cdGo: 'start' })
  }
  return {
    toList: () => s.set((x) => ({ screen: 'list', overlay: null, focus: null, net: 'ok', hosts: x.role === 'fan' ? x.hosts.filter((h) => !h.self) : x.hosts })),
    stream,
    /** 再試行: lần thử lại thành công (E3). */
    retry: () => {
      s.set({ failStream: false })
      stream()
    },
    close: () => s.set({ overlay: null }),
    cam: () => s.set((x) => ({ cam: !x.cam })),
    mic: () => s.set((x) => ({ mic: !x.mic })),
    /** Đổi camera trước/sau: không có tác dụng khi camera tắt. */
    flip: () => s.set((x) => (x.cam ? { front: !x.front } : {})),
    permOk: () => s.set({ perm: true }),
    pickCover: () => s.set({ overlay: 'coverSheet' }),
    /** v3.07: カメラロール mở thư viện (ảnh và video, v3.08), không tự gán như trước. */
    pickRoll: () => s.set({ overlay: 'coverLib' }),
    /** Chọn một video: tải, lỗi thì ERR-006 (E5); đang phát video chờ thì video mới phát từ đầu. */
    coverSel: (c: string, kind: 'photo' | 'video') => {
      s.set({ overlay: 'loading' })
      s.later(900, () => {
        const x = s.get()
        if (x.failVideo) return s.set({ overlay: 'err006' })
        s.set({ cover: true, coverC: c, coverKind: kind, overlay: null, ...(x.mode === 'cover' && { coverStart: Date.now() }) })
      })
    },
    removeCover: () => s.set({ overlay: 'removeCover' }),
    removeCoverOk: () => s.set({ cover: false, overlay: null }),
    thumbEdit: () => s.set({ overlay: 'thumbSheet' }),
    /** v3.07: mở thư viện (chỉ ảnh). */
    thumbRoll: () => s.set({ overlay: 'thumbLib' }),
    thumbSel: (c: string) => {
      s.set({ overlay: 'loading' })
      s.later(700, () => s.set({ thumbMine: true, thumbC: c, overlay: null }))
    },
    thumbReset: () => s.set({ thumbMine: false, overlay: null }),
    prepToggle: () => s.set((x) => ({ prepMin: !x.prepMin })),
    setPrepMin: (v: boolean) => s.set({ prepMin: v }),
  }
}

/** Bình luận đang mở menu (cũng có thể là bình luận đang ghim). */
const ovComment = (x: SimState): Comment | undefined =>
  x.comments.find((c) => c.id === x.ov?.id) ?? (x.pinned && x.pinned.id === x.ov?.id ? x.pinned : undefined)

/** Hành động trên màn live của nghệ sĩ (Đợt 3b). */
export function liveActions(s: Sim, lang: Lang) {
  /**
   * Mời fan (doInvite của v2.29): hết chỗ thì báo; gửi lời mời (toast), lời mời chờ 30 giây.
   * Khoảng 3,2 giây sau fan nhận (dòng hệ thống) hoặc từ chối (toast, C4).
   */
  const invite = (name: string) => {
    if (slotsLeft(s.get()) <= 0) return s.showToast(tr(lang, 'stageFull12'), { icon: 'warn' })
    // P7: mời từ danh sách yêu cầu thì yêu cầu đó chuyển sang lời mời đang chờ.
    s.set((x) => ({ pending: [...x.pending, { name, left: 30 }], requests: x.requests.filter((r) => r.name !== name) }))
    s.showToast(tr(lang, 'inviteSent', name), { icon: 'send' })
    s.later(3200, () => {
      const x = s.get()
      if (!x.pending.some((p) => p.name === name)) return
      const pending = x.pending.filter((p) => p.name !== name)
      if (x.declineNames.includes(name)) {
        s.set({ pending })
        return s.showToast(tr(lang, 'declinedBy', name), { icon: 'info' })
      }
      s.set({ pending, hosts: [...x.hosts, host(name, { guest: true })], guestsTotal: x.guestsTotal + 1, comments: sysMsg(x, 'joined', name, 'users') })
    })
  }
  const modOk = (key: 'kickedT' | 'blockedT', icon: 'kick' | 'ban') => {
    const c = ovComment(s.get())
    s.set((x) => ({ overlay: null, ...(c?.name && { mutedUsers: [...x.mutedUsers, c.name] }) }))
    if (c?.name) s.showToast(tr(lang, key, c.name), { icon })
  }
  const p = prepActions(s)
  const coverLive = () => s.get().screen === 'live' && s.get().mode === 'cover'
  return {
    ...p,
    /** Video chờ đang phát: camera, mic chỉ đổi khi chuyển sang camera, báo bằng toast. */
    cam: () => {
      if (!coverLive()) return p.cam()
      if (s.get().opt === 'B') return s.set({ overlay: 'countdown', cd: 3, cdGo: 'camera' })
      const v = !s.get().cam
      s.set({ cam: v })
      s.showToast(tr(lang, 'applyLaterCam', v ? 1 : 0), { icon: v ? 'cam' : 'camoff', ms: 2600 })
    },
    mic: () => {
      if (!coverLive()) return p.mic()
      const v = !s.get().mic
      s.set({ mic: v })
      s.showToast(tr(lang, 'applyLaterMic', v ? 1 : 0), { icon: v ? 'mic' : 'micoff', ms: 2600 })
    },
    end: () => s.set({ overlay: 'endConfirm' }),
    /** Phase 1 về danh sách; phase 2 sang màn tổng kết (P15). */
    endOk: () =>
      s.set((x) =>
        x.p2
          ? { overlay: null, peak: Math.max(x.peak, x.viewers), screen: 'summary', endAt: Date.now() }
          : { overlay: null, peak: Math.max(x.peak, x.viewers), screen: 'list', hosts: x.hosts.filter((h) => !h.self && !h.guest) },
      ),
    toCamera: () => s.set({ overlay: 'countdown', cd: 3, cdGo: 'camera' }),
    /** Viên ふた絵 cạnh ô bình luận (v3.06) mở menu: chuyển sang camera, đổi video chờ. */
    coverMenu: () => s.set({ overlay: 'coverMenu' }),
    coverChange: () => s.set({ overlay: 'coverSheet' }),
    /** Bấm ô: phóng to ô đó và hiện dải ô nhỏ; bấm lại để thu về. */
    tile: (id: string) => s.set((x) => ({ focus: x.focus === id ? null : id })),
    tileMenu: (id: string) => s.set({ overlay: 'tileMenu', ov: { id } }),
    muteGuest: () => s.set((x) => ({ overlay: null, hosts: x.hosts.map((h) => (h.id === x.ov?.id ? { ...h, mic: false } : h)) })),
    removeGuest: () =>
      s.set((x) => ({ overlay: null, hosts: x.hosts.filter((h) => h.id !== x.ov?.id), focus: x.focus === x.ov?.id ? null : x.focus })),
    cmenu: (id: number) => {
      if (s.get().role !== 'artist' || s.get().screen !== 'live') return
      s.set({ overlay: 'cmenu', ov: { id } })
    },
    pinBar: () => {
      if (s.get().role !== 'artist' || !s.get().pinned) return
      s.set((x) => ({ overlay: 'cmenu', ov: { id: x.pinned!.id } }))
    },
    /** Ghim hoặc bỏ ghim bình luận của chính mình (kết quả hiện ngay trên màn, không toast). */
    pin: () =>
      s.set((x) => {
        const c = ovComment(x)
        if (!c || c.name !== x.me) return { overlay: null }
        return { overlay: null, pinned: x.pinned?.id === c.id ? null : c }
      }),
    /** Mời fan lên sân khấu từ bình luận (C2). */
    inviteC: () => {
      const c = ovComment(s.get())
      s.set({ overlay: null })
      if (c?.name) invite(c.name)
    },
    /** P16: mời từ tab 視聴者 của bảng 参加者 (bảng vẫn mở). */
    invite: (name: string) => invite(name),
    withdraw: (name: string) => s.set((x) => ({ pending: x.pending.filter((p) => p.name !== name) })),
    parts: () => s.get().p2 && s.set((x) => ({ overlay: 'parts', ...(x.tab === 'req' && x.prop !== 'req' && { tab: 'view' }) })),
    tab: (v: SimState['tab']) => s.set({ tab: v }),
    setVq: (v: string) => s.set({ vq: v }),
    muteGuestId: (id: string) => s.set((x) => ({ hosts: x.hosts.map((h) => (h.id === id ? { ...h, mic: false } : h)) })),
    removeGuestId: (id: string) => s.set((x) => ({ hosts: x.hosts.filter((h) => h.id !== id), focus: x.focus === id ? null : x.focus })),
    openStore: () => {
      s.set({ overlay: null })
      s.showToast(tr(lang, 'storeT'), { icon: 'info' })
    },
    /** Nút ảnh cạnh ô bình luận: mở thư viện; nghệ sĩ khác đang chia sẻ thì báo lý do (A20). */
    mediaPick: () => {
      const x = s.get()
      if (x.share && x.share.by !== x.me) {
        s.set({ overlay: null })
        return s.showToast(tr(lang, 'otherSharing'), { icon: 'image' })
      }
      s.set({ overlay: 'mediaPick' })
    },
    /** Chọn một mục: file không hợp lệ thì ERR (E7), còn lại sang xem trước (mặc định bật tiếng video). */
    mediaSel: (i: number) => {
      const it = MEDIA[i]
      if (!it) return
      if (it.bad) return s.set({ overlay: 'fileErr' })
      s.set({ pick: { ...it, audio: true }, overlay: 'mediaPrev' })
    },
    mediaAudio: () => s.set((x) => (x.pick ? { pick: { ...x.pick, audio: !x.pick.audio } } : {})),
    /** Bắt đầu (hoặc đổi) chia sẻ: video có tiếng thì mic tự tắt và khoá, dừng thì trả mic như trước (toast vì người dùng không tự thấy). */
    shareStart: () => {
      const x = s.get()
      const p = x.pick
      if (!p) return
      const old = myShare(x)
      const oldLock = micLocked(x)
      const prevMic = oldLock ? old!.prevMic! : x.mic
      const share = { by: x.me, kind: p.kind, c: p.c, playing: true, audio: p.kind === 'video' && p.audio, start: old ? old.start : Date.now(), prevMic }
      const lock = share.kind === 'video' && share.audio
      s.set({ share, mic: lock ? false : prevMic, overlay: null, focus: null })
      if (lock) s.showToast(tr(lang, 'micOffToast'), { icon: 'micoff', ms: 3600 })
      else if (oldLock && prevMic) s.showToast(tr(lang, 'micBackToast'), { icon: 'mic', ms: 3600 })
    },
    micLocked: () => s.showToast(tr(lang, 'micLockedT'), { icon: 'micoff', ms: 3600 }),
    shareMenu: () => s.set({ overlay: 'shareMenu', ov: null }),
    shareMenuChange: () => s.set({ overlay: 'mediaPick' }),
    shareStop: () => {
      const x = s.get()
      const m = myShare(x)
      const was = micLocked(x)
      s.set({ share: null, overlay: null, ...(m && { mic: !!m.prevMic }) })
      if (was && m?.prevMic) s.showToast(tr(lang, 'micBackToast'), { icon: 'mic' })
    },
    /** ERR-008 再接続: có mạng lại, toast 再接続しました (E1). */
    reconnect: () => {
      s.set({ overlay: null, net: 'ok', netLeft: 10 })
      s.showToast(tr(lang, 'reconnected'), { icon: 'wifi' })
    },
    /** Màn xem (B1 đến B3): 配信に参加 sang màn chuẩn bị (vào phát cùng, không đổi được thumbnail); đủ 12 người thì báo lý do. */
    viewerGoLive: () => {
      if (s.get().hosts.length >= 12) return s.showToast(tr(lang, 'stageFullHint'), { icon: 'info' })
      s.set({ screen: 'prep', focus: null, owner: false })
    },
    /** P18: bật/tắt nhận thông báo khi có chỗ (nút tự đổi trạng thái, không toast). */
    slotNotify: () => s.set((x) => ({ slotOn: !x.slotOn })),
    /** P3, P5: đuổi khỏi buổi live, chặn: hỏi xác nhận trước. */
    kickC: () => s.set({ overlay: 'kickQ' }),
    blockC: () => s.set({ overlay: 'blockQ' }),
    /** Người bị đuổi, chặn biến khỏi bình luận; toast vì trên màn không còn dấu vết (docs/01 3c.10). */
    kickOk: () => modOk('kickedT', 'kick'),
    blockOk: () => modOk('blockedT', 'ban'),
    /** P1: công tắc slow mode trong menu bình luận (công tắc tự đổi, không toast). */
    slow: () => s.set((x) => ({ slow: !x.slow })),
    /** P7: bật/tắt nhận yêu cầu lên sân khấu; từ chối một yêu cầu. */
    toggleReq: () => s.set((x) => ({ requestsOpen: !x.requestsOpen })),
    reject: (name: string) => s.set((x) => ({ requests: x.requests.filter((r) => r.name !== name) })),
    /** Ẩn bình luận: toast có nút 元に戻す trong 5 giây (docs/01 3c.10). */
    hide: () => {
      const id = s.get().ov?.id as number
      s.set((x) => ({ hidden: [...x.hidden, id], lastHidden: id, overlay: null }))
      s.showToast(tr(lang, 'hiddenT'), {
        sub: tr(lang, 'hiddenSubT'),
        icon: 'eyeslash',
        ms: 5000,
        action: { label: tr(lang, 'undo'), run: () => s.set((x) => ({ hidden: x.hidden.filter((h) => h !== x.lastHidden), lastHidden: null, toast: null })) },
      })
    },
  }
}


export const SLOW_MS = 5000
const NG = ['バカ', 'ばか', '死ね', 'きもい', 'idiot', 'stupid', 'kill']

/** Ô bình luận và bàn phím mô phỏng (submit, syncSend, pinToggle của v2.29). */
export function commentActions(s: Sim, lang: Lang) {
  const submit = () => {
    const x = s.get()
    const v = x.draft.trim()
    if (!v) return
    // Từ không phù hợp: phase 1 xoá lặng lẽ (chưa có BE kiểm tra); phase 2 báo lỗi ngay trên ô nhập (P19).
    if (NG.some((w) => v.toLowerCase().includes(w))) return s.set(x.p2 ? { cmtErr: tr(lang, 'ngT') } : { cmtErr: null, draft: '' })
    const artist = x.role === 'artist'
    // P2: slow mode, fan gửi tiếp chưa đủ 5 giây thì nút gửi đang đếm, không gửi.
    if (!artist && x.slow && x.lastSent && Date.now() - x.lastSent < SLOW_MS) return
    const comments = addComment(x, { name: artist ? x.me : x.fanMe, text: v, artist, guest: x.screen === 'fanStage' })
    const pin = artist && x.pinNext
    s.set({ comments, cnt: x.cnt + 1, draft: '', cmtErr: null, lastSent: Date.now(), ...(pin && { pinned: comments.at(-1)!, pinNext: false }) })
  }
  return {
    submit,
    setDraft: (v: string) => s.set((x) => ({ draft: v.slice(0, 100), cmtErr: x.cmtErr && null })),
    key: (k: string) => s.set((x) => ({ draft: (k === 'bs' ? x.draft.slice(0, -1) : x.draft + k).slice(0, 100), cmtErr: null })),
    openKb: () => s.set((x) => (x.overlay ? {} : { kb: true })),
    closeKb: () => s.set({ kb: false }),
    pinToggle: () => s.set((x) => ({ pinNext: !x.pinNext })),
  }
}
