'use client'

// Các mảnh dùng chung của bình luận: ô viết, một chuỗi trả lời, khung vào quyền nội bộ, danh sách chung.
import { useRef, useState, type ReactNode } from 'react'
import { Check, KeyRound, Link2, Lock, LogOut, MessageSquare, RotateCcw, Send, Trash2, X } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import type { UiLang } from '@/i18n/ui'
import type { Comments, SendError } from '@/lib/comments/client'
import { MAX_BODY, MAX_NAME, type Reply, type Scope, type Thread } from '@/lib/comments/types'
import { cn } from '@/lib/utils'
import { JS, type JsKey } from './strings'

const ERR: Record<SendError, JsKey> = { code: 'cErrCode', wait: 'cErrWait', unset: 'cErrUnset', missing: 'cErrMissing', net: 'cErrNet' }
const Err = ({ L, e }: { L: UiLang; e: SendError | null }) =>
  e && (
    <p role="alert" className="text-sm text-destructive">
      {JS(L, ERR[e])}
    </p>
  )

const when = (L: UiLang, at: number) => new Intl.DateTimeFormat(L === 'ja' ? 'ja-JP' : 'vi-VN', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(at)

export function ScopeBadge({ L, scope }: { L: UiLang; scope: Scope }) {
  return scope === 'internal' ? (
    <Badge variant="secondary">
      <Lock data-icon="inline-start" />
      {JS(L, 'cInternal')}
    </Badge>
  ) : (
    <Badge variant="outline">{JS(L, 'cClient')}</Badge>
  )
}

/** Ô viết: tên (nhớ ở máy), nội dung, phạm vi (chỉ người nội bộ được chọn). Gửi hỏng thì giữ nguyên chữ đã gõ. */
export function Composer({
  L,
  cm,
  text,
  onText,
  scope,
  onScope,
  placeholder,
  onSend,
  onCancel,
}: {
  L: UiLang
  cm: Comments
  text: string
  onText: (t: string) => void
  scope?: Scope
  onScope?: (s: Scope) => void
  placeholder: string
  onSend: () => ReturnType<Comments['reply']>
  onCancel?: () => void
}) {
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<SendError | null>(null)
  // Ô tên chỉ hiện khi chưa có tên lúc mở; không biến mất giữa lúc đang gõ.
  const [askName, setAskName] = useState(!cm.name.trim())
  const ok = !!text.trim() && !!cm.name.trim() && !busy
  const send = async () => {
    if (!ok) return
    setBusy(true)
    setErr(null)
    const r = await onSend()
    setBusy(false)
    if (r.ok) setAskName(false)
    else setErr(r.error)
  }
  return (
    <form
      data-testid="c-form"
      className="grid gap-2"
      onSubmit={(e) => {
        e.preventDefault()
        void send()
      }}
    >
      {askName ? (
        <Input value={cm.name} maxLength={MAX_NAME} onChange={(e) => cm.setName(e.target.value)} aria-label={JS(L, 'cName')} placeholder={JS(L, 'cName')} autoComplete="name" data-testid="c-name" />
      ) : (
        <p className="flex min-w-0 items-center gap-1 text-xs text-muted-foreground">
          <span className="truncate">{JS(L, 'cAs').replace('{t}', cm.name)}</span>
          <Button type="button" variant="link" size="xs" onClick={() => setAskName(true)} data-testid="c-rename">
            {JS(L, 'cRename')}
          </Button>
        </p>
      )}
      <Textarea
        autoFocus={!askName}
        value={text}
        maxLength={MAX_BODY}
        onChange={(e) => onText(e.target.value)}
        aria-label={placeholder}
        placeholder={placeholder}
        className="max-h-48"
        data-testid="c-body"
        onKeyDown={(e) => {
          // Đang gõ tiếng Nhật (IME) thì Enter là chọn chữ, không gửi.
          if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && !e.nativeEvent.isComposing) {
            e.preventDefault()
            void send()
          }
        }}
      />
      {cm.internal && scope && onScope && (
        <ToggleGroup variant="outline" size="sm" spacing={0} className="w-full" aria-label={JS(L, 'cScope')} value={[scope]} onValueChange={(v: string[]) => v[0] && onScope(v[0] as Scope)}>
          <ToggleGroupItem value="internal" className="flex-1" data-testid="c-scope-internal">
            <Lock data-icon="inline-start" />
            {JS(L, 'cInternalOnly')}
          </ToggleGroupItem>
          <ToggleGroupItem value="client" className="flex-1" data-testid="c-scope-client">
            {JS(L, 'cClientToo')}
          </ToggleGroupItem>
        </ToggleGroup>
      )}
      <Err L={L} e={err} />
      <div className="flex items-center justify-end gap-2">
        {onCancel && (
          <Button type="button" variant="ghost" size="sm" onClick={onCancel} data-testid="c-cancel">
            {JS(L, 'cCancel')}
          </Button>
        )}
        <Button type="submit" size="sm" disabled={!ok} data-testid="c-send">
          <Send data-icon="inline-start" />
          {JS(L, 'cSend')}
        </Button>
      </div>
    </form>
  )
}

function Message({ L, c, canDelete, onDelete }: { L: UiLang; c: Reply; canDelete: boolean; onDelete: () => void }) {
  const [sure, setSure] = useState(false)
  return (
    <div className="grid gap-1" data-testid="c-msg">
      <div className="flex min-h-6 items-center gap-2">
        <b className="min-w-0 truncate text-sm font-semibold">{c.name}</b>
        {c.staff && <Badge variant="secondary">{JS(L, 'cStaff')}</Badge>}
        <span className="flex-none text-xs text-muted-foreground tabular-nums">{when(L, c.at)}</span>
        {canDelete &&
          (sure ? (
            <Button variant="destructive" size="xs" className="ml-auto" onClick={onDelete} onBlur={() => setSure(false)} data-testid="c-del-ok">
              {JS(L, 'cDeleteSure')}
            </Button>
          ) : (
            <Button variant="ghost" size="icon-xs" className="ml-auto text-muted-foreground" aria-label={JS(L, 'cDelete')} title={JS(L, 'cDelete')} onClick={() => setSure(true)} data-testid="c-del">
              <Trash2 />
            </Button>
          ))}
      </div>
      <p className="text-sm break-words whitespace-pre-wrap">{c.body}</p>
    </div>
  )
}

/** Loại máy, chiều máy lúc ghim; iPhone dọc là mặc định nên không ghi. */
export const spotText = (L: UiLang, t: Thread) => [t.dev === 'android' && 'Android', t.or === 'land' && JS(L, 'cLand')].filter(Boolean).join(' · ')

/** Một bình luận: thu gọn là một dòng để bấm; mở ra là cả chuỗi, ô trả lời, đã xử lý, chép link. */
export function ThreadItem({ L, cm, t, no, open, onOpen, onClose, link, note }: { L: UiLang; cm: Comments; t: Thread; no: number; open: boolean; onOpen: () => void; onClose: () => void; link: string; note?: ReactNode }) {
  const [text, setText] = useState('')
  const [err, setErr] = useState<SendError | null>(null)
  const [copied, setCopied] = useState(false)
  const run = async (p: ReturnType<Comments['remove']>) => {
    setErr(null)
    const r = await p
    if (!r.ok) setErr(r.error)
    return r.ok
  }
  const num = (
    <span className={cn('grid size-6 flex-none place-items-center rounded-full text-xs font-semibold tabular-nums', t.scope === 'internal' ? 'bg-foreground text-background' : 'bg-primary text-primary-foreground', t.resolvedBy && 'bg-muted text-muted-foreground')}>
      {t.resolvedBy ? <Check className="size-3.5" /> : no}
    </span>
  )
  if (!open)
    return (
      <button type="button" onClick={onOpen} data-testid="c-item" data-id={t.id} className="flex w-full items-start gap-3 rounded-2xl p-3 text-left outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50">
        {num}
        <span className="grid min-w-0 flex-1 gap-1">
          <span className="flex items-center gap-2">
            <b className="min-w-0 truncate text-sm font-semibold">{t.name}</b>
            <span className="flex-none text-xs text-muted-foreground tabular-nums">{when(L, t.at)}</span>
          </span>
          <span className="line-clamp-2 text-sm break-words">{t.body}</span>
          {(cm.internal || t.replies.length > 0 || spotText(L, t)) && (
            <span className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              {cm.internal && <ScopeBadge L={L} scope={t.scope} />}
              {spotText(L, t) && <span>{spotText(L, t)}</span>}
              {t.replies.length > 0 && <span>{JS(L, 'cReplies', t.replies.length)}</span>}
            </span>
          )}
        </span>
      </button>
    )
  return (
    <section data-testid="c-thread" data-id={t.id} className="grid gap-4 rounded-2xl border bg-background p-4">
      <header className="flex items-center gap-1">
        {num}
        <span className="mr-auto flex items-center gap-2 pl-1 text-xs text-muted-foreground">
          {cm.internal && <ScopeBadge L={L} scope={t.scope} />}
          {spotText(L, t)}
        </span>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={JS(L, copied ? 'cCopied' : 'cCopy')}
          title={JS(L, copied ? 'cCopied' : 'cCopy')}
          data-testid="c-copy"
          onClick={() =>
            navigator.clipboard?.writeText(link).then(
              () => {
                setCopied(true)
                window.setTimeout(() => setCopied(false), 1600)
              },
              () => window.prompt(JS(L, 'cCopy'), link),
            )
          }
        >
          {copied ? <Check /> : <Link2 />}
        </Button>
        <Button variant="ghost" size="icon-sm" aria-label={JS(L, 'cBack')} title={JS(L, 'cBack')} onClick={onClose} data-testid="c-close">
          <X />
        </Button>
      </header>
      {note}
      <Message L={L} c={t} canDelete={cm.internal || (t.mine && !t.replies.length)} onDelete={() => void run(cm.remove(t.id)).then((ok) => ok && onClose())} />
      {t.replies.map((r) => (
        <Message key={r.id} L={L} c={r} canDelete={cm.internal || r.mine} onDelete={() => void run(cm.remove(r.id))} />
      ))}
      {t.resolvedBy && <p className="text-xs text-muted-foreground">{JS(L, 'cDoneBy').replace('{t}', t.resolvedBy)}</p>}
      <Err L={L} e={err} />
      <Button variant="outline" size="sm" onClick={() => void run(cm.resolve(t.id, !t.resolvedBy))} data-testid="c-resolve">
        {t.resolvedBy ? <RotateCcw data-icon="inline-start" /> : <Check data-icon="inline-start" />}
        {JS(L, t.resolvedBy ? 'cReopen' : 'cResolve')}
      </Button>
      <Composer
        L={L}
        cm={cm}
        text={text}
        onText={setText}
        placeholder={JS(L, 'cReply')}
        onSend={async () => {
          const r = await cm.reply(t.id, text)
          if (r.ok) setText('')
          return r
        }}
      />
    </section>
  )
}

/** Chân danh sách: vào hoặc thoát quyền nội bộ. */
export function InternalAccess({ L, cm }: { L: UiLang; cm: Comments }) {
  const [open, setOpen] = useState(false)
  const [code, setCode] = useState('')
  const [err, setErr] = useState<SendError | null>(null)
  if (cm.internal)
    return (
      <div className="flex items-center gap-2 text-xs text-muted-foreground" data-testid="c-internal-on">
        <Lock className="size-3.5 flex-none" />
        <span className="mr-auto">{JS(L, 'cInternalOn')}</span>
        <Button variant="ghost" size="xs" onClick={() => void cm.leave()} data-testid="c-leave">
          <LogOut data-icon="inline-start" />
          {JS(L, 'cLeave')}
        </Button>
      </div>
    )
  if (!open)
    return (
      <Button variant="ghost" size="xs" className="justify-self-start text-muted-foreground" onClick={() => setOpen(true)} data-testid="c-enter">
        <KeyRound data-icon="inline-start" />
        {JS(L, 'cEnter')}
      </Button>
    )
  return (
    <form
      className="grid gap-2"
      onSubmit={async (e) => {
        e.preventDefault()
        setErr(null)
        const r = await cm.enter(code)
        if (!r.ok) return setErr(r.error)
        setCode('')
        setOpen(false)
      }}
    >
      <div className="flex gap-2">
        <Input autoFocus type="password" autoComplete="off" value={code} onChange={(e) => setCode(e.target.value)} aria-label={JS(L, 'cCode')} placeholder={JS(L, 'cCode')} data-testid="c-code" />
        <Button type="submit" disabled={!code} data-testid="c-code-ok">
          {JS(L, 'cCodeOk')}
        </Button>
      </div>
      <Err L={L} e={err} />
    </form>
  )
}

type Status = 'open' | 'done' | 'all'

/** Danh sách mọi bình luận trên sơ đồ. */
export function CommentList({ L, cm, screenTitle, onPick, onClose }: { L: UiLang; cm: Comments; screenTitle: (id: string) => string; onPick: (t: Thread) => void; onClose: () => void }) {
  const [status, setStatus] = useState<Status>('open')
  const [scope, setScope] = useState<Scope | 'all'>('all')
  const box = useRef<HTMLElement>(null)
  const scoped = cm.threads.filter((t) => !cm.internal || scope === 'all' || t.scope === scope)
  const is = (s: Status) => scoped.filter((t) => s === 'all' || !!t.resolvedBy === (s === 'done'))
  // Mới có trả lời hoặc mới viết thì lên trên.
  const last = (t: Thread) => t.replies.at(-1)?.at ?? t.at
  const rows = is(status).sort((a, b) => last(b) - last(a))
  return (
    <aside
      ref={box}
      data-testid="c-list"
      data-noscroll
      aria-label={JS(L, 'cTitle')}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.stopPropagation()
          onClose()
        }
      }}
      className="absolute inset-y-0 right-0 z-20 flex w-[min(380px,100%)] cursor-auto touch-auto flex-col border-l bg-background select-text"
    >
      <header className="flex items-center gap-2 px-5 pt-4 pb-3">
        <h2 className="mr-auto text-base font-semibold">{JS(L, 'cTitle')}</h2>
        <Button autoFocus variant="ghost" size="icon-sm" aria-label={JS(L, 'close')} onClick={onClose} data-testid="c-list-x">
          <X />
        </Button>
      </header>
      <div className="grid gap-2 px-5 pb-3">
        <ToggleGroup variant="outline" size="sm" spacing={0} className="w-full" aria-label={JS(L, 'cStatus')} value={[status]} onValueChange={(v: string[]) => v[0] && setStatus(v[0] as Status)}>
          {(['open', 'done', 'all'] as const).map((s) => (
            <ToggleGroupItem key={s} value={s} className="flex-1" data-testid={`c-st-${s}`}>
              {JS(L, ({ open: 'cOpen', done: 'cDone', all: 'cAll' } as const)[s])}
              <span className="text-muted-foreground tabular-nums">{is(s).length}</span>
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        {cm.internal && (
          <ToggleGroup variant="outline" size="sm" spacing={0} className="w-full" aria-label={JS(L, 'cScope')} value={[scope]} onValueChange={(v: string[]) => v[0] && setScope(v[0] as Scope | 'all')}>
            {(['all', 'client', 'internal'] as const).map((s) => (
              <ToggleGroupItem key={s} value={s} className="flex-1" data-testid={`c-sc-${s}`}>
                {JS(L, ({ all: 'cAll', client: 'cClient', internal: 'cInternal' } as const)[s])}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        )}
      </div>
      <ul className="min-h-0 flex-1 overflow-y-auto border-t px-2 py-2 [scrollbar-width:thin]">
        {rows.map((t) => (
          <li key={t.id}>
            <button type="button" onClick={() => onPick(t)} data-testid="c-row" data-id={t.id} className="flex w-full gap-3 rounded-2xl p-3 text-left outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50">
              <span className="grid min-w-0 flex-1 gap-1">
                <span className="flex min-w-0 items-baseline gap-2 text-xs text-muted-foreground">
                  <b className="flex-none font-semibold tabular-nums">{t.screen.toUpperCase()}</b>
                  <span className="truncate">{screenTitle(t.screen)}</span>
                </span>
                <span className="line-clamp-3 text-sm break-words">{t.body}</span>
                <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                  <span className="max-w-full truncate font-medium text-foreground">{t.name}</span>
                  <span className="tabular-nums">{when(L, last(t))}</span>
                  {t.replies.length > 0 && <span>{JS(L, 'cReplies', t.replies.length)}</span>}
                  {t.resolvedBy && <span>{JS(L, 'cDone')}</span>}
                  {cm.internal && <ScopeBadge L={L} scope={t.scope} />}
                </span>
              </span>
            </button>
          </li>
        ))}
        {!rows.length && (
          <li className="grid justify-items-center gap-2 px-6 py-12 text-center text-sm text-muted-foreground" data-testid="c-empty">
            <MessageSquare className="size-5" />
            {JS(L, cm.threads.length ? 'cNone' : 'cHow')}
          </li>
        )}
      </ul>
      <footer className="grid border-t px-4 py-3">
        <InternalAccess L={L} cm={cm} />
      </footer>
    </aside>
  )
}
