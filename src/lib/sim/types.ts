// Trạng thái mô phỏng của điện thoại (S của v2.29). Chỉ khai báo phần đã port; thêm dần theo từng đợt.
export type Host = { id: string; name: string; mic: boolean; cam: boolean; self?: boolean; guest?: boolean; featured?: boolean }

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
})

export const host = (name: string, o: Partial<Host> = {}): Host => ({
  id: (o.guest ? 'g_' : 'a_') + name.toLowerCase(),
  name,
  mic: true,
  cam: true,
  ...o,
})
