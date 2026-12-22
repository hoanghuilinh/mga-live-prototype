// Bình luận ghim trên màn (/journey, v3.19). Dùng chung cho máy chủ và trình duyệt.

/** client: khách và nội bộ cùng thấy. internal: chỉ người đã nhập mã nội bộ thấy (máy chủ lọc, không gửi về máy khách). */
export type Scope = 'client' | 'internal'

export type Reply = {
  id: string
  name: string
  body: string
  at: number
  /** Người viết đã nhập mã nội bộ (máy chủ ghi, người dùng không tự khai được). */
  staff: boolean
  /** Do chính trình duyệt này viết. */
  mine: boolean
  edited: boolean
  reactions: Reaction[]
}
/** Cảm xúc (v3.21): gộp theo loại; names là tên những người đã thả (người chưa khai tên thì bỏ trống). */
export const REACTIONS = ['like', 'love', 'party', 'look'] as const
export type ReactionKind = (typeof REACTIONS)[number]
export type Reaction = { kind: ReactionKind; n: number; mine: boolean; names: string[] }

/** Màn đang hiện lúc ghim (v3.20). scene null: trạng thái ban đầu của màn (giống ảnh ở /journey); khác null: sau khi đã thao tác, vd 'live:shareMenu'. */
export type Spot = { dev: 'ios' | 'android'; or: 'port' | 'land'; scene: string | null }
export const BASE_SPOT: Spot = { dev: 'ios', or: 'port', scene: null }
/** Ghim nằm đúng chỗ trên ảnh dọc ở trạng thái ban đầu. */
export const onBase = (t: Spot) => t.or === 'port' && !t.scene

/** x, y: vị trí ghim theo tỉ lệ 0 đến 1 trên ảnh màn. */
export type Thread = Reply & Spot & { screen: string; x: number; y: number; scope: Scope; resolvedBy: string | null; replies: Reply[] }

/** Lần hoạt động cuối của một chuỗi: trả lời mới nhất, hoặc lúc viết. */
export const lastAt = (t: Thread) => t.replies.at(-1)?.at ?? t.at

export type CommentsState = { enabled: boolean; internal: boolean; threads: Thread[] }

export const MAX_BODY = 2000
export const MAX_NAME = 40
