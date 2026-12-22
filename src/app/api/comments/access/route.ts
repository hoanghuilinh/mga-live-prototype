import { NextResponse, type NextRequest } from 'next/server'
import { codeOk, codeUsable, COOKIE, issue, MAX_AGE, sameOrigin } from '@/lib/comments/access'
import { commentsEnabled, recordAttempt, tooManyAttempts } from '@/lib/comments/store'

const fail = (status: number, error: string) => NextResponse.json({ error }, { status })
const cookie = (req: NextRequest, value: string, maxAge: number) => {
  const r = NextResponse.json({ ok: true })
  const https = (req.headers.get('x-forwarded-proto') ?? req.nextUrl.protocol).startsWith('https')
  r.cookies.set(COOKIE, value, { httpOnly: true, sameSite: 'strict', secure: https, path: '/api/comments', maxAge })
  return r
}

/** Vào quyền nội bộ bằng mã: { code }. */
export async function POST(req: NextRequest) {
  if (!commentsEnabled()) return fail(404, 'disabled')
  if (!sameOrigin(req)) return fail(403, 'origin')
  if (!codeUsable()) return fail(409, 'unset')
  const b = await req.json().catch(() => null)
  try {
    if (await tooManyAttempts()) return fail(429, 'wait')
    if (typeof b?.code !== 'string' || !codeOk(b.code)) {
      await recordAttempt()
      return fail(401, 'code')
    }
  } catch (e) {
    console.error('[comments]', e)
    return fail(503, 'store')
  }
  return cookie(req, issue(), MAX_AGE)
}

/** Thoát quyền nội bộ. */
export async function DELETE(req: NextRequest) {
  return sameOrigin(req) ? cookie(req, '', 0) : fail(403, 'origin')
}
