// Trạng thái mô phỏng của điện thoại (S của v2.29). Chỉ khai báo phần đã port; thêm dần theo từng đợt.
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
  icon?: 'exit' | 'cam' | 'info'
}

export type Screen = 'list' | 'prep' | 'live' | 'viewer' | 'fanWatch' | 'fanStage' | 'summary'
export type ListState = null | 'loading' | 'empty' | 'offline'
export type Net = 'ok' | 'off' | 'weak'

export type Toast = { id: number; text: string; icon?: 'x' | 'check' }

export type SimState = {
  role: 'artist' | 'fan'
  screen: Screen
  p2: boolean
  hosts: Host[]
  me: string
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
  /** Giờ hiện tại, cập nhật mỗi giây (đồng hồ phiên live đọc từ đây, không gọi Date.now khi vẽ). */
  now: number
}

export const fresh = (p2: boolean): SimState => ({
  role: 'artist',
  screen: 'list',
  p2,
  hosts: [],
  me: 'Haru',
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
  now: Date.now(),
})

export const me = (o: Partial<Host> = {}): Host => ({ ...host('Haru'), self: true, ...o })
export const gst = (name: string, o: Partial<Host> = {}): Host => host(name, { guest: true, ...o })

export const host = (name: string, o: Partial<Host> = {}): Host => ({
  id: (o.guest ? 'g_' : 'a_') + name.toLowerCase(),
  name,
  mic: true,
  cam: true,
  ...o,
})
