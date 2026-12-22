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
}
/** x, y: vị trí ghim theo tỉ lệ 0 đến 1 trên ảnh màn. */
export type Thread = Reply & { screen: string; x: number; y: number; scope: Scope; resolvedBy: string | null; replies: Reply[] }

export type CommentsState = { enabled: boolean; internal: boolean; threads: Thread[] }

export const MAX_BODY = 2000
export const MAX_NAME = 40
