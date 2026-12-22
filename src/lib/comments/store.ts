import 'server-only'

// Lưu bình luận bằng Postgres. Vercel: Neon (biến DATABASE_URL do Vercel tự thêm khi tạo database).
// Test và máy cá nhân: COMMENTS_STORE=memory chạy Postgres trong bộ nhớ (PGlite), nên test chạy đúng câu SQL của bản thật.
import { neon } from '@neondatabase/serverless'
import type { Reaction, ReactionKind, Reply, Scope, Spot, Thread } from './types'

type Row = Record<string, unknown>
type Query = (text: string, params?: unknown[]) => Promise<Row[]>

const SCHEMA = [
  `create table if not exists mga_comments (
    id uuid primary key,
    parent_id uuid references mga_comments(id),
    screen text not null,
    x real not null,
    y real not null,
    scope text not null check (scope in ('client', 'internal')),
    name text not null,
    body text not null,
    staff boolean not null,
    author text not null,
    created_at timestamptz not null default clock_timestamp(),
    resolved_by text,
    resolved_at timestamptz,
    deleted_at timestamptz
  )`,
  `create index if not exists mga_comments_parent on mga_comments (parent_id)`,
  // v3.20: ghim trên điện thoại chạy thật.
  `alter table mga_comments add column if not exists dev text not null default 'ios', add column if not exists orient text not null default 'port', add column if not exists scene text, add column if not exists edited_at timestamptz`,
  // v3.21: cảm xúc, mỗi người một lần cho mỗi loại.
  `create table if not exists mga_comment_reactions (
    comment_id uuid not null references mga_comments(id),
    kind text not null,
    author text not null,
    name text not null,
    at timestamptz not null default clock_timestamp(),
    primary key (comment_id, kind, author)
  )`,
  `create table if not exists mga_comment_attempts (at timestamptz not null default clock_timestamp())`,
]

const dbUrl = () => process.env.DATABASE_URL || process.env.POSTGRES_URL
const memory = () => process.env.COMMENTS_STORE === 'memory' && !process.env.VERCEL && !process.env.NETLIFY

/** Chỉ bật khi có database VÀ trang đang có mật khẩu: link mở thì không ai đọc hay viết được bình luận. */
export const commentsEnabled = () => memory() || (!!dbUrl() && !!process.env.SITE_PASSWORD)

async function connect(): Promise<Query> {
  let q: Query
  if (memory()) {
    const pkg = '@electric-sql/pglite'
    const { PGlite } = await import(/* turbopackIgnore: true */ pkg)
    const db = new PGlite()
    q = async (text, params) => (await db.query(text, params)).rows
  } else {
    const sql = neon(dbUrl()!)
    q = (text, params) => sql.query(text, params) as Promise<Row[]>
  }
  for (const s of SCHEMA) await q(s)
  return q
}

// Giữ trên globalThis: các route đóng gói riêng vẫn dùng chung một kết nối.
const g = globalThis as typeof globalThis & { __mgaComments?: Promise<Query> }
function db(): Promise<Query> {
  g.__mgaComments ??= connect().catch((e) => {
    g.__mgaComments = undefined // lần sau thử lại
    throw e
  })
  return g.__mgaComments
}

/** Điều kiện xem được: khách không bao giờ chạm tới dòng nội bộ, kể cả khi biết id. */
const visible = `deleted_at is null and ($1::boolean or scope = 'client')`

/** Gộp theo loại, giữ thứ tự loại được thả trước. */
function group(rows: unknown): Reaction[] {
  const m = new Map<ReactionKind, Reaction>()
  for (const r of (rows ?? []) as { kind: ReactionKind; name: string; mine: boolean }[]) {
    const g = m.get(r.kind) ?? { kind: r.kind, n: 0, mine: false, names: [] }
    g.n++
    g.mine ||= r.mine
    if (r.name) g.names.push(r.name)
    m.set(r.kind, g)
  }
  return [...m.values()]
}

export async function listThreads(internal: boolean, author: string): Promise<Thread[]> {
  const q = await db()
  const rows = await q(
    `select id, parent_id, screen, x::float8 as x, y::float8 as y, dev, orient, scene, scope, name, body, staff, author = $2 as mine,
       (extract(epoch from created_at) * 1000)::float8 as at, resolved_by, edited_at is not null as edited,
       (select json_agg(json_build_object('kind', r.kind, 'name', r.name, 'mine', r.author = $2) order by r.at) from mga_comment_reactions r where r.comment_id = c.id) as reactions
     from mga_comments c where ${visible} order by created_at`,
    [internal, author],
  )
  const base = (r: Row): Reply => ({ id: r.id as string, name: r.name as string, body: r.body as string, at: Number(r.at), staff: r.staff as boolean, mine: r.mine as boolean, edited: r.edited as boolean, reactions: group(r.reactions) })
  const threads = new Map<string, Thread>()
  for (const r of rows)
    if (!r.parent_id)
      threads.set(r.id as string, { ...base(r), screen: r.screen as string, x: Number(r.x), y: Number(r.y), dev: r.dev as Spot['dev'], or: r.orient as Spot['or'], scene: r.scene as string | null, scope: r.scope as Scope, resolvedBy: r.resolved_by as string | null, replies: [] })
  for (const r of rows) if (r.parent_id) threads.get(r.parent_id as string)?.replies.push(base(r))
  return [...threads.values()]
}

type Who = { name: string; body: string; staff: boolean; author: string }

export async function addThread(c: Who & Spot & { screen: string; x: number; y: number; scope: Scope }) {
  const q = await db()
  const id = crypto.randomUUID()
  await q(`insert into mga_comments (id, screen, x, y, scope, name, body, staff, author, dev, orient, scene) values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`, [
    id, c.screen, c.x, c.y, c.scope, c.name, c.body, c.staff, c.author, c.dev, c.or, c.scene,
  ])
  return id
}

/** Trả lời theo phạm vi của bình luận gốc; bình luận đã xử lý thì mở lại. Trả null khi không thấy bình luận gốc. */
export async function addReply(parent: string, internal: boolean, c: Who) {
  const q = await db()
  const id = crypto.randomUUID()
  const rows = await q(
    `insert into mga_comments (id, parent_id, screen, x, y, scope, name, body, staff, author)
     select $3::uuid, id, screen, x, y, scope, $4, $5, $6::boolean, $7 from mga_comments where ${visible} and id = $2::uuid and parent_id is null returning id`,
    [internal, parent, id, c.name, c.body, c.staff, c.author],
  )
  if (!rows.length) return null
  await q(`update mga_comments set resolved_by = null, resolved_at = null where id = $1::uuid`, [parent])
  return id
}

export async function setResolved(id: string, internal: boolean, by: string | null) {
  const q = await db()
  const rows = await q(
    `update mga_comments set resolved_by = $3::text, resolved_at = case when $3::text is null then null else now() end
     where ${visible} and id = $2::uuid and parent_id is null returning id`,
    [internal, id, by],
  )
  return rows.length > 0
}

/** Sửa chữ: chỉ người viết. */
export async function editBody(id: string, internal: boolean, author: string, body: string) {
  const q = await db()
  const rows = await q(`update mga_comments set body = $4, edited_at = now() where ${visible} and id = $2::uuid and author = $3 returning id`, [internal, id, author, body])
  return rows.length > 0
}

/** Chuyển ghim: người viết hoặc nội bộ. */
export async function move(id: string, internal: boolean, author: string, x: number, y: number) {
  const q = await db()
  const rows = await q(`update mga_comments set x = $4::real, y = $5::real where ${visible} and id = $2::uuid and parent_id is null and ($1::boolean or author = $3) returning id`, [internal, id, author, x, y])
  return rows.length > 0
}

export async function react(id: string, internal: boolean, author: string, kind: ReactionKind, on: boolean, name: string) {
  const q = await db()
  const rows = await q(`select id from mga_comments where ${visible} and id = $2::uuid`, [internal, id])
  if (!rows.length) return false
  if (on) await q(`insert into mga_comment_reactions (comment_id, kind, author, name) values ($1::uuid, $2, $3, $4) on conflict do nothing`, [id, kind, author, name])
  else await q(`delete from mga_comment_reactions where comment_id = $1::uuid and kind = $2 and author = $3`, [id, kind, author])
  return true
}

/** Xoá mềm (còn trong database). Khách chỉ xoá được bình luận của mình khi chưa ai trả lời; nội bộ xoá được mọi bình luận. */
export async function remove(id: string, internal: boolean, author: string) {
  const q = await db()
  const rows = await q(
    `update mga_comments c set deleted_at = now()
     where ${visible} and id = $2::uuid
       and ($1::boolean or (author = $3 and not exists (select 1 from mga_comments r where r.parent_id = c.id and r.deleted_at is null)))
     returning id`,
    [internal, id, author],
  )
  return rows.length > 0
}

/** Chống dò mã nội bộ: tối đa 20 lần sai trong 10 phút (đếm trong database vì máy chủ Vercel có nhiều bản chạy song song). */
export async function tooManyAttempts() {
  const q = await db()
  const [r] = await q(`select count(*)::int as n from mga_comment_attempts where at > now() - interval '10 minutes'`)
  return Number(r.n) >= 20
}
export async function recordAttempt() {
  const q = await db()
  await q(`delete from mga_comment_attempts where at < now() - interval '1 day'`)
  await q(`insert into mga_comment_attempts default values`)
}
