'use client'

// Bình luận phía trình duyệt: tải, tự cập nhật, gửi. Bản chưa cấu hình (thiếu database hoặc mật khẩu trang) thì enabled = false và giao diện ẩn hẳn.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { CommentsState, Scope, Spot } from './types'

const POLL = 30_000
/** Không thao tác 10 phút thì ngừng tự cập nhật, để database gói miễn phí được nghỉ. */
const IDLE = 10 * 60_000

const read = (k: string) => {
  try {
    return localStorage.getItem(k)
  } catch {
    return null
  }
}
const keep = (k: string, v: string) => {
  try {
    localStorage.setItem(k, v)
  } catch {}
}
let token = ''
/** Mã ngẫu nhiên của trình duyệt này, chỉ để biết bình luận nào là của mình. */
function author() {
  token ||= read('mgaCommentAuthor') || crypto.randomUUID()
  keep('mgaCommentAuthor', token)
  return token
}

export type SendError = 'code' | 'wait' | 'unset' | 'missing' | 'net'
type Result = { ok: true; id?: string } | { ok: false; error: SendError }

async function call(method: string, body: unknown, path = ''): Promise<Result> {
  try {
    const r = await fetch(`/api/comments${path}`, { method, headers: { 'content-type': 'application/json', 'x-mga-author': author() }, body: JSON.stringify(body) })
    const j = await r.json().catch(() => ({}))
    if (r.ok) return { ok: true, id: j.id }
    return { ok: false, error: (['code', 'wait', 'unset', 'missing'] as const).find((e) => e === j.error) ?? 'net' }
  } catch {
    return { ok: false, error: 'net' }
  }
}

type State = CommentsState & { ready: boolean }
/** Giữ kết quả gần nhất khi chuyển trang trong app, để ghim và số không nháy. */
let cache: State | null = null

export function useComments() {
  const [state, setState] = useState<State>(() => cache ?? { enabled: false, internal: false, threads: [], ready: false })
  const [name, setNameState] = useState('')
  const last = useRef('')
  const turn = useRef(0)
  const load = useCallback(async () => {
    const t = ++turn.current
    try {
      const r = await fetch('/api/comments', { cache: 'no-store', headers: { 'x-mga-author': author() } })
      if (!r.ok) return
      const s = await r.text()
      // Bỏ câu trả lời đến trễ hơn lượt tải mới; không vẽ lại khi không có gì đổi.
      if (t !== turn.current || s === last.current) return
      last.current = s
      cache = { ...(JSON.parse(s) as CommentsState), ready: true }
      setState(cache)
    } catch {}
  }, [])

  useEffect(() => {
    // Đọc tên đã lưu sau khi hydrate (localStorage không có ở server).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNameState(read('mgaCommentName') ?? '')
    void load()
  }, [load])

  useEffect(() => {
    if (!state.enabled) return
    let active = Date.now()
    const touch = () => {
      active = Date.now()
    }
    const tick = () => document.visibilityState === 'visible' && Date.now() - active < IDLE && void load()
    const back = () => {
      touch()
      tick()
    }
    const t = window.setInterval(tick, POLL)
    window.addEventListener('pointerdown', touch)
    window.addEventListener('keydown', touch)
    window.addEventListener('focus', back)
    return () => {
      window.clearInterval(t)
      window.removeEventListener('pointerdown', touch)
      window.removeEventListener('keydown', touch)
      window.removeEventListener('focus', back)
    }
  }, [state.enabled, load])

  return useMemo(() => {
    const send = async (method: string, body: unknown, path?: string) => {
      const r = await call(method, body, path)
      if (r.ok || r.error === 'missing') await load()
      return r
    }
    return {
      ...state,
      name,
      setName: (n: string) => {
        setNameState(n)
        keep('mgaCommentName', n)
      },
      add: (c: Spot & { screen: string; x: number; y: number; scope: Scope; body: string }) => send('POST', { ...c, name }),
      reply: (parent: string, body: string) => send('POST', { parent, body, name }),
      resolve: (id: string, resolved: boolean) => send('PATCH', { id, resolved, name: name.trim() || '?' }),
      remove: (id: string) => send('DELETE', { id }),
      enter: (code: string) => send('POST', { code }, '/access'),
      leave: () => send('DELETE', {}, '/access'),
    }
  }, [state, name, load])
}

export type Comments = ReturnType<typeof useComments>
