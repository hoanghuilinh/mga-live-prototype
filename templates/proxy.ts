// Basic Auth cho toàn bộ site (Next.js 16: file này tên proxy.ts, đặt cùng cấp với thư mục app/.
// Repo này dùng src/ nên đường dẫn đúng là src/proxy.ts; đặt ở gốc repo sẽ bị Next bỏ qua, site không có mật khẩu).
// Đặt SITE_USER và SITE_PASSWORD trên Vercel (Production + Preview). Bỏ trống SITE_PASSWORD thì không khoá (máy cá nhân).
// Trước khi dùng: đối chiếu tài liệu Next.js đúng phiên bản trong package.json (tên hàm export, config matcher).
import { NextResponse, type NextRequest } from 'next/server'

export function proxy(req: NextRequest) {
  const user = process.env.SITE_USER ?? 'mga'
  const pass = process.env.SITE_PASSWORD
  const res = (r: NextResponse) => {
    r.headers.set('X-Robots-Tag', 'noindex, nofollow')
    return r
  }
  if (!pass) return res(NextResponse.next())

  const header = req.headers.get('authorization') ?? ''
  const [scheme, encoded] = header.split(' ')
  if (scheme === 'Basic' && encoded) {
    const decoded = decodeBasic(encoded)
    if (decoded) {
      const [u, ...rest] = decoded.split(':')
      if (safeEqual(u, user) && safeEqual(rest.join(':'), pass)) return res(NextResponse.next())
    }
  }
  return res(
    new NextResponse('Authentication required', {
      status: 401,
      headers: { 'WWW-Authenticate': 'Basic realm="MGA Live prototype", charset="UTF-8"' },
    }),
  )
}

// Giải mã base64 theo UTF-8 (mật khẩu có dấu vẫn đúng); chuỗi hỏng thì trả null thay vì lỗi 500.
function decodeBasic(encoded: string): string | null {
  try {
    const bin = atob(encoded)
    return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)))
  } catch {
    return null
  }
}

function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false
  let d = 0
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return d === 0
}

export const config = {
  // Bỏ qua file tĩnh do Next tạo; mọi trang và ảnh trong public/ đều bị khoá.
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
