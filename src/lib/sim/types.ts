// Trạng thái mô phỏng của điện thoại (S của v2.29). Chỉ khai báo phần đã port; thêm dần theo từng đợt.
/** Phương án trên trang so sánh (?opt=): B của standby-golive, M2 của media-controls (bản chính là phương án A của cả hai). */
export type Opt = 'B' | 'M2' | null
export const OPTS = ['B', 'M2'] as const

export type Host = {
  id: string
  name: string
  mic: boolean
  cam: boolean
  self?: boolean
  guest?: boolean
  featured?: boolean
  /** App của người này đang chạy nền (A11): ô đen, icon camera tắt. */
  bg?: boolean
  /** Chưa nhận được hình (A15): ô đen, icon tín hiệu. */
  nov?: boolean
  /** Đang phát video chờ (A6). */
  cover?: boolean
  weak?: boolean
}

/** Một dòng bình luận: của fan (k là chỉ số câu mẫu), chữ riêng (tx theo ngôn ngữ), hoặc dòng hệ thống (sys). */
export type Comment = {
  id: number
  name?: string
  k?: number
  tx?: { ja: string; en: string }
  text?: string
  artist?: boolean
  guest?: boolean
  sys?: boolean
  key?: string
  arg?: string
  icon?: 'exit' | 'cam' | 'info' | 'users'
}

export type Screen = 'list' | 'prep' | 'live' | 'viewer' | 'fanWatch' | 'fanStage' | 'summary' | 'pip'
export type ListState = null | 'loading' | 'empty' | 'offline'
/** Mạng: off là máy không có mạng (E8); temp là rớt mạng tạm trong buổi live (E1); lost là mất hẳn (E2). */
export type Net = 'ok' | 'off' | 'weak' | 'temp' | 'lost'

/** Ảnh hoặc video đang chia sẻ trong buổi live (S.share của v2.29). c là tên ảnh trong public/assets. */
export type Share = { by: string; kind: 'photo' | 'video'; c: string; playing: boolean; audio: boolean; start: number; prevMic?: boolean; feat?: boolean }
/** Mục trong thư viện ảnh mô phỏng (MEDIA của v2.29). bad: file không chia sẻ được (E7). */
export type Media = { kind: 'photo' | 'video'; c: string; d?: string; bad?: boolean }
export const MEDIA: Media[] = [
  { kind: 'photo', c: 'ph-thumb2' },
  { kind: 'video', c: 'ph-cover', d: '0:15' },
  { kind: 'photo', c: 'ph-thumb1' },
  { kind: 'video', c: 'ph-rear', d: '0:42', bad: true },
  { kind: 'photo', c: 'ph-kai' },
  { kind: 'photo', c: 'ph-ren' },
]

/** v3.08 (Linh chốt): ふた絵 chọn được ảnh hoặc video (lặp trong buổi live), thư viện giống A17; file lỗi của A17 (E7) ở đây đọc được. */
export const COVER_LIB: Media[] = MEDIA.map((m) => ({ kind: m.kind, c: m.c, d: m.d }))
/** v3.07: thumbnail chỉ nhận ảnh nên thư viện chỉ hiện ảnh. */
export const THUMB_LIB: Media[] = [
  { kind: 'photo', c: 'ph-thumbup' },
  { kind: 'photo', c: 'ph-thumb2' },
  { kind: 'photo', c: 'ph-kai' },
  { kind: 'photo', c: 'ph-ren' },
  { kind: 'photo', c: 'ph-sho' },
  { kind: 'photo', c: 'ph-aoi' },
]

export type ToastIcon = 'x' | 'check' | 'cam' | 'camoff' | 'mic' | 'micoff' | 'eyeslash' | 'send' | 'info' | 'wifi' | 'image' | 'clock' | 'warn' | 'kick' | 'ban' | 'flag' | 'hand'
/** Toast trên cùng: tiêu đề, dòng phụ (sub) và nút hành động (ví dụ 元に戻す). */
/** tk: chuỗi dịch lúc vẽ (toast do nhịp nền tạo ra, nơi chưa biết ngôn ngữ). */
export type Toast = { id: number; text: string; tk?: { key: string; arg?: string }; sub?: string; icon?: ToastIcon; action?: { label: string; run: () => void } }

export type SimState = {
  role: 'artist' | 'fan'
  screen: Screen
  p2: boolean
  hosts: Host[]
  me: string
  /** Tên fan của người dùng khi ở vai fan. */
  fanMe: string
  listState: ListState
  /** Trạng thái sau khi tải lại xong (D23: vẫn trống). */
  listAfter: ListState
  net: Net
  thumb: number
  viewers: number
  overlay: string | null
  toast: Toast | null
  // Màn chuẩn bị (Đợt 2, phần 2)
  cam: boolean
  mic: boolean
  front: boolean
  perm: boolean
  cover: boolean
  failStream: boolean
  failVideo: boolean
  oldApp: boolean
  /** Bảng của màn chuẩn bị đang thu gọn (kéo thanh nắm xuống). */
  prepMin: boolean
  /** P21: nghệ sĩ đã tự đổi thumbnail. */
  thumbMine: boolean
  /** v3.07: ảnh của video chờ và thumbnail đã chọn trong thư viện. */
  coverC: string
  coverKind: 'photo' | 'video'
  thumbC: string
  /** P21: nghệ sĩ tạo chương trình (thấy nút đổi thumbnail); false khi vào phát cùng. */
  owner: boolean
  /** Cách lên sóng: camera hoặc video chờ (goLiveNow). */
  mode: 'camera' | 'cover' | null
  // Màn live (Đợt 3)
  comments: Comment[]
  pinned: Comment | null
  hidden: number[]
  mutedUsers: string[]
  liveStart: number
  coverStart: number
  /** Ô đang nói (viền sáng), đổi ngẫu nhiên mỗi 2,6 giây. */
  talk: string | null
  focus: string | null
  guestsTotal: number
  /** Số liệu màn tổng kết (P15): người xem cao nhất, tổng bình luận. */
  peak: number
  cnt: number
  /** Đếm ngược chuyển từ video chờ sang camera (A6). */
  cd: number
  /** Đếm ngược để làm gì: lên sóng từ màn chuẩn bị (start) hay chuyển video chờ sang camera (camera). */
  cdGo: 'start' | 'camera'
  /** Phương án đang thử trên trang so sánh /compare (tham số ?opt=); null là bản chính. */
  opt: Opt
  /** Đối tượng của overlay đang mở (bình luận, ô video). */
  ov: { id: number | string } | null
  lastHidden: number | null
  /** Bàn phím mô phỏng đang mở (bấm vào ô bình luận). */
  kb: boolean
  /** Chữ đang gõ trong ô bình luận. */
  draft: string
  /** Nút ghim cạnh ô nhập đang bật: bình luận gửi tiếp theo được ghim (v2.27). */
  pinNext: boolean
  /** Lỗi gửi bình luận (từ không phù hợp, phase 2). */
  cmtErr: string | null
  /** Lúc bấm kết thúc phát: thời lượng ở màn tổng kết đứng yên. */
  endAt: number | null
  /** Số giây còn lại trước khi báo ERR-008 khi rớt mạng tạm (E1). */
  netLeft: number
  /** Mạng của chính mình yếu: hạ chất lượng, hiện thông báo (E6). */
  selfWeak: boolean
  /** Phase 2: đã bật nhận thông báo khi sân khấu có chỗ (P18). */
  slotOn: boolean
  /** Đang chia sẻ ảnh/video (A19, A20). */
  share: Share | null
  /** Mục đang xem trước trước khi chia sẻ (A18). */
  pick: (Media & { audio: boolean }) | null
  /** Lời mời lên sân khấu đang chờ fan trả lời (left: giây còn lại, 30 giây). */
  pending: { name: string; left: number }[]
  /** Fan sẽ từ chối khi được mời (C4). */
  declineNames: string[]
  /** Tab của bảng 参加者 (phase 2): đang lên sóng, người xem. */
  tab: 'on' | 'req' | 'view'
  /** Chữ tìm người xem trong bảng 参加者 (P17). */
  vq: string
  // Màn fan (Đợt 6)
  /** D11: đang vào phòng (khung xương, khoảng 2 giây). */
  joining: boolean
  /** D12: video dừng để tải (lớp 読み込み中…). */
  buffering: boolean
  /** D16: fan đang đọc bình luận cũ: id bình luận cuối còn hiện; bình luận mới hơn được đếm trên nút 新着コメント. */
  cmFreeze: number | null
  /** P24: có nút thả tim. */
  react: boolean
  /** P26: avatar trong bình luận. */
  cmAv: boolean
  /** Lời mời lên sân khấu (fan): số giây còn lại trước khi tự từ chối (D4). */
  fanInvLeft: number
  /** D14: fan từ chối quyền camera của hệ điều hành. */
  camDenied: boolean
  /** P22: nút リンクをコピー đang ở trạng thái コピーしました. */
  copied: boolean
  /** P20: mở link khi buổi live đã kết thúc. */
  linkEnded: boolean
  /** P25: cửa sổ nhỏ đã đóng. */
  pipGone: boolean
  // Đề xuất phase 2 (Đợt 7)
  /** Đề xuất đang bật của case (prop của v2.29): slow mode, đuổi, chặn, fan báo cáo, yêu cầu lên sân khấu. */
  prop: Prop | null
  /** P1, P2: slow mode, mỗi fan 5 giây một bình luận. */
  slow: boolean
  /** P2: lúc fan gửi bình luận gần nhất (đếm 5 giây trên nút gửi). */
  lastSent: number | null
  /** P7 đến P10: nghệ sĩ đang nhận yêu cầu lên sân khấu. */
  requestsOpen: boolean
  /** P7: yêu cầu đang chờ (m: số phút trước). */
  requests: { name: string; m: number }[]
  /** P8, P9: fan đã gửi yêu cầu, đang chờ. */
  fanReq: boolean
  /** Giờ hiện tại, cập nhật mỗi giây (đồng hồ phiên live đọc từ đây, không gọi Date.now khi vẽ). */
  now: number
}

export const fresh = (p2: boolean): SimState => ({
  role: 'artist',
  screen: 'list',
  p2,
  hosts: [],
  me: 'Haru',
  fanMe: 'ringo',
  listState: null,
  listAfter: null,
  net: 'ok',
  thumb: 1,
  viewers: 1204,
  overlay: null,
  toast: null,
  cam: true,
  mic: true,
  front: true,
  perm: true,
  cover: false,
  failStream: false,
  failVideo: false,
  oldApp: false,
  prepMin: false,
  thumbMine: false,
  coverC: 'ph-cover',
  coverKind: 'video',
  thumbC: 'ph-thumbup',
  owner: true,
  mode: null,
  comments: [],
  pinned: null,
  hidden: [],
  mutedUsers: [],
  liveStart: Date.now() - 1122000,
  coverStart: Date.now(),
  talk: null,
  focus: null,
  guestsTotal: 0,
  peak: 3482,
  cnt: 12904,
  cd: 3,
  cdGo: 'camera',
  opt: null,
  ov: null,
  lastHidden: null,
  endAt: null,
  kb: false,
  draft: '',
  pinNext: false,
  cmtErr: null,
  netLeft: 10,
  selfWeak: false,
  slotOn: false,
  share: null,
  pick: null,
  pending: [],
  declineNames: [],
  tab: 'view',
  vq: '',
  joining: false,
  buffering: false,
  cmFreeze: null,
  react: false,
  cmAv: false,
  fanInvLeft: 30,
  camDenied: false,
  copied: false,
  linkEnded: false,
  pipGone: false,
  prop: null,
  slow: false,
  lastSent: null,
  requestsOpen: false,
  requests: [],
  fanReq: false,
  now: Date.now(),
})

export type Prop = 'slow' | 'kick' | 'block' | 'fanReport' | 'req'
/** P7: ba yêu cầu mẫu (REQ của v2.29). */
export const REQ = [
  { name: 'ringo', m: 1 },
  { name: 'mga_fan_07', m: 3 },
  { name: 'nao', m: 4 },
]

/** Chia sẻ của chính mình (myShare của v2.29). */
export const myShare = (x: SimState) => (x.share && !x.share.feat && x.role === 'artist' && x.share.by === x.me ? x.share : null)
/** Đang chia sẻ video có tiếng: mic bị khoá tắt (micLocked của v2.29). */
export const micLocked = (x: SimState) => {
  const m = myShare(x)
  return !!(m && m.kind === 'video' && m.audio)
}

export const STAGE_MAX = 12
/** Số chỗ còn trống trên sân khấu, trừ cả lời mời đang chờ (fanSlotsLeft của v2.29). */
export const slotsLeft = (x: SimState) => STAGE_MAX - x.hosts.length - x.pending.length

export const me = (o: Partial<Host> = {}): Host => ({ ...host('Haru'), self: true, ...o })
export const gst = (name: string, o: Partial<Host> = {}): Host => host(name, { guest: true, ...o })

export const host = (name: string, o: Partial<Host> = {}): Host => ({
  id: (o.guest ? 'g_' : 'a_') + name.toLowerCase(),
  name,
  mic: true,
  cam: true,
  ...o,
})
