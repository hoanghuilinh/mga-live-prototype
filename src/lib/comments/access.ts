import 'server-only'

// Quyền nội bộ: nhập đúng COMMENTS_INTERNAL_CODE thì nhận cookie có chữ ký (httpOnly, 30 ngày). Đổi mã thì mọi cookie cũ hết hiệu lực.
import { createHash, createHmac, timingSafeEqual } from 'node:crypto'
import type { NextRequest } from 'next/server'

export const COOKIE = 'mga_internal'
export const MAX_AGE = 30 * 24 * 3600
export const MIN_CODE = 8

const code = () => process.env.COMMENTS_INTERNAL_CODE ?? ''
export const codeUsable = () => code().length >= MIN_CODE

const sha = (s: string) => createHash('sha256').update(s).digest()
const same = (a: string, b: string) => timingSafeEqual(sha(a), sha(b))
const sign = (exp: string) => createHmac('sha256', code()).update(`mga-internal:${exp}`).digest('base64url')

export const codeOk = (input: string) => codeUsable() && same(input, code())

export function issue() {
  const exp = String(Math.floor(Date.now() / 1000) + MAX_AGE)
  return `${exp}.${sign(exp)}`
}

export function isInternal(req: NextRequest) {
  const [exp, mac] = (req.cookies.get(COOKIE)?.value ?? '').split('.')
  return !!exp && !!mac && codeUsable() && Number(exp) * 1000 > Date.now() && same(mac, sign(exp))
}

/** Trình duyệt nào viết: mã ngẫu nhiên giữ ở máy người viết, máy chủ chỉ lưu bản băm. */
export const authorOf = (req: NextRequest) => {
  const t = req.headers.get('x-mga-author') ?? ''
  return /^[\w-]{16,64}$/.test(t) ? sha(t).toString('hex') : ''
}

/** Lệnh ghi chỉ nhận từ chính trang này (chặn trang khác gửi hộ bằng mật khẩu đã lưu trong trình duyệt). */
export function sameOrigin(req: NextRequest) {
  const o = req.headers.get('origin')
  try {
    return !!o && new URL(o).host === req.headers.get('host') && !!req.headers.get('content-type')?.startsWith('application/json')
  } catch {
    return false
  }
}
