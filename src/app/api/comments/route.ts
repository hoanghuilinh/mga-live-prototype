import { connection, NextResponse, type NextRequest } from 'next/server'
import { detailOrder, JOURNEY } from '@/data/journey'
import { CURRENT_LANES } from '@/data/journey-current'
import { authorOf, isInternal, sameOrigin } from '@/lib/comments/access'
import { addReply, addThread, commentsEnabled, editBody, listThreads, move, react, remove, setResolved } from '@/lib/comments/store'
import { MAX_BODY, MAX_NAME, REACTIONS, type CommentsState } from '@/lib/comments/types'

const SCREENS = new Set(detailOrder([...JOURNEY, ...CURRENT_LANES]).map((s) => s.id))
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i

const reply = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } })
const fail = (status: number, error: string) => reply({ error }, status)

async function readBody(req: NextRequest): Promise<Record<string, unknown> | null> {
  const b = await req.json().catch(() => null)
  return b && typeof b === 'object' && !Array.isArray(b) ? b : null
}
const text = (v: unknown, max: number) => {
  const s = typeof v === 'string' ? v.trim() : ''
  return s && s.length <= max ? s : null
}
const ratio = (v: unknown) => (typeof v === 'number' && v >= 0 && v <= 1 ? v : null)

/** Kiểm tra chung cho mọi lệnh, đổi lỗi database thành 503 (chi tiết chỉ ghi ở nhật ký máy chủ). */
async function guard(run: () => Promise<NextResponse>) {
  try {
    return await run()
  } catch (e) {
    console.error('[comments]', e)
    return fail(503, 'store')
  }
}
const write = (req: NextRequest, run: (b: Record<string, unknown>, internal: boolean, author: string) => Promise<NextResponse>) =>
  guard(async () => {
    if (!commentsEnabled()) return fail(404, 'disabled')
    if (!sameOrigin(req)) return fail(403, 'origin')
    const author = authorOf(req)
    const b = await readBody(req)
    if (!b || !author) return fail(400, 'input')
    return run(b, isInternal(req), author)
  })

export async function GET(req: NextRequest) {
  await connection()
  return guard(async () => {
    if (!commentsEnabled()) return reply({ enabled: false, internal: false, threads: [] } satisfies CommentsState)
    const internal = isInternal(req)
    return reply({ enabled: true, internal, threads: await listThreads(internal, authorOf(req)) } satisfies CommentsState)
  })
}

/** Bình luận mới { screen, x, y, dev, or, scene, scope, name, body } hoặc trả lời { parent, name, body }. */
export const POST = (req: NextRequest) =>
  write(req, async (b, internal, author) => {
    const name = text(b.name, MAX_NAME)
    const body = text(b.body, MAX_BODY)
    if (!name || !body) return fail(400, 'input')
    const who = { name, body, staff: internal, author }
    if (b.parent !== undefined) {
      if (typeof b.parent !== 'string' || !UUID.test(b.parent)) return fail(400, 'input')
      const id = await addReply(b.parent, internal, who)
      return id ? reply({ id }, 201) : fail(404, 'missing')
    }
    const x = ratio(b.x)
    const y = ratio(b.y)
    if (typeof b.screen !== 'string' || !SCREENS.has(b.screen) || x === null || y === null) return fail(400, 'input')
    const dev = b.dev ?? 'ios'
    const or = b.or ?? 'port'
    const scene = b.scene ?? null
    if ((dev !== 'ios' && dev !== 'android') || (or !== 'port' && or !== 'land') || !(scene === null || (typeof scene === 'string' && /^[\w:]{1,60}$/.test(scene)))) return fail(400, 'input')
    if (b.scope !== 'client' && b.scope !== 'internal') return fail(400, 'input')
    if (b.scope === 'internal' && !internal) return fail(403, 'internal')
    return reply({ id: await addThread({ ...who, screen: b.screen, x, y, dev, or, scene, scope: b.scope }) }, 201)
  })

/** Một trong bốn: { id, resolved, name } xử lý hoặc mở lại; { id, body } sửa; { id, x, y } chuyển ghim; { id, react, on, name } thả hoặc bỏ cảm xúc. */
export const PATCH = (req: NextRequest) =>
  write(req, async (b, internal, author) => {
    const id = b.id
    if (typeof id !== 'string' || !UUID.test(id)) return fail(400, 'input')
    const done = (ok: boolean) => (ok ? reply({ ok: true }) : fail(404, 'missing'))
    const name = text(b.name, MAX_NAME)
    if (b.body !== undefined) {
      const body = text(b.body, MAX_BODY)
      return body ? done(await editBody(id, internal, author, body)) : fail(400, 'input')
    }
    if (b.x !== undefined || b.y !== undefined) {
      const x = ratio(b.x)
      const y = ratio(b.y)
      return x === null || y === null ? fail(400, 'input') : done(await move(id, internal, author, x, y))
    }
    if (b.react !== undefined) {
      const kind = REACTIONS.find((k) => k === b.react)
      return !kind || typeof b.on !== 'boolean' ? fail(400, 'input') : done(await react(id, internal, author, kind, b.on, name ?? ''))
    }
    if (typeof b.resolved !== 'boolean' || (b.resolved && !name)) return fail(400, 'input')
    return done(await setResolved(id, internal, b.resolved ? name : null))
  })

/** { id } */
export const DELETE = (req: NextRequest) =>
  write(req, async (b, internal, author) => {
    if (typeof b.id !== 'string' || !UUID.test(b.id)) return fail(400, 'input')
    return (await remove(b.id, internal, author)) ? reply({ ok: true }) : fail(404, 'missing')
  })
