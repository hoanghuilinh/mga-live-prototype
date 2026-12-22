'use client'

// Các mảnh dùng chung của bình luận: ô viết, một chuỗi trả lời, khung vào quyền nội bộ, danh sách chung.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowDownUp, Check, Ellipsis, Eye, Heart, KeyRound, Link2, Lock, LogOut, Mail, MessageSquare, PartyPopper, Pencil, RotateCcw, Send, SmilePlus, ThumbsUp, Trash2, X } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Textarea } from '@/components/ui/textarea'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import type { UiLang } from '@/i18n/ui'
import type { Comments, SendError } from '@/lib/comments/client'
import { lastAt, MAX_BODY, MAX_NAME, REACTIONS, type Reaction, type ReactionKind, type Reply, type Scope, type Thread } from '@/lib/comments/types'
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

/** Chữ đầu của tên, như ảnh đại diện mặc định của Figma. */
export const initial = (name: string) => (Array.from(name.trim())[0] ?? '?').toUpperCase()

export function Avatar({ t, className }: { t: { name: string; staff: boolean }; className?: string }) {
  return (
    <span aria-hidden className={cn('grid size-7 flex-none place-items-center rounded-full text-xs font-semibold', t.staff ? 'bg-foreground text-background' : 'bg-primary/15 text-foreground', className)}>
      {initial(t.name)}
    </span>
  )
}

export const NewDot = ({ L, k = 'cIsNew', className }: { L: UiLang; k?: JsKey; className?: string }) => (
  <span data-testid="c-new" role="img" aria-label={JS(L, k)} title={JS(L, k)} className={cn('size-2 flex-none rounded-full bg-destructive', className)} />
)

/** Đang gõ tiếng Nhật (IME): Enter là chọn chữ. Safari báo Enter đó bằng keyCode 229 sau khi isComposing đã tắt. */
const composing = (e: React.KeyboardEvent) => e.nativeEvent.isComposing || e.keyCode === 229

/** Ô nhiều dòng: Enter gửi, Shift + Enter xuống dòng; bàn phím cảm ứng thì Enter xuống dòng, gửi bằng nút (Ctrl/Cmd + Enter luôn gửi). */
function Body({ onSend, ...p }: { onSend: () => void } & React.ComponentProps<typeof Textarea>) {
  return (
    <Textarea
      maxLength={MAX_BODY}
      className="max-h-48 min-h-10"
      rows={1}
      {...p}
      onKeyDown={(e) => {
        if (e.key !== 'Enter' || composing(e) || e.shiftKey) return
        if (!(e.ctrlKey || e.metaKey) && matchMedia('(pointer: coarse)').matches) return
        e.preventDefault()
        onSend()
      }}
    />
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
  focus = false,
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
  /** Đưa con trỏ vào ô khi mở. */
  focus?: boolean
}) {
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<SendError | null>(null)
  // Ô tên chỉ hiện khi chưa có tên lúc mở; không biến mất giữa lúc đang gõ.
  const [askName, setAskName] = useState(!cm.name.trim())
  const ok = !!text.trim() && !!cm.name.trim() && !busy
  const nameBox = useRef<HTMLInputElement>(null)
  const send = async () => {
    if (text.trim() && !cm.name.trim()) nameBox.current?.focus()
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
        <Input
          ref={nameBox}
          autoFocus={focus}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && composing(e)) e.preventDefault()
          }}
          value={cm.name} maxLength={MAX_NAME} onChange={(e) => cm.setName(e.target.value)} aria-label={JS(L, 'cName')} placeholder={JS(L, 'cName')} autoComplete="name" data-testid="c-name" />
      ) : (
        <p className="flex min-w-0 items-center gap-1 text-xs text-muted-foreground">
          <span className="truncate">{JS(L, 'cAs').replace('{t}', cm.name)}</span>
          <Button type="button" variant="link" size="xs" onClick={() => setAskName(true)} data-testid="c-rename">
            {JS(L, 'cRename')}
          </Button>
        </p>
      )}
      <Body autoFocus={focus && !askName} value={text} onChange={(e) => onText(e.target.value)} aria-label={placeholder} placeholder={placeholder} data-testid="c-body" onSend={() => void send()} />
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
        <span className="mr-auto text-xs text-muted-foreground pointer-coarse:hidden">{JS(L, 'cEnterHint')}</span>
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

const ICON: Record<ReactionKind, typeof Heart> = { like: ThumbsUp, love: Heart, party: PartyPopper, look: Eye }
const R = (k: ReactionKind) => `cR_${k}` as JsKey

/** Cộng hoặc bớt cảm xúc của mình đang gửi. */
function withPending(list: Reaction[], pend: Partial<Record<ReactionKind, boolean>>, me: string): Reaction[] {
  const out = list.map((r) => {
    const on = pend[r.kind]
    if (on === undefined || on === r.mine) return r
    return on ? { ...r, mine: true, n: r.n + 1, names: me ? [...r.names, me] : r.names } : { ...r, mine: false, n: r.n - 1, names: r.names.filter((x) => x !== me) }
  })
  for (const k of REACTIONS) if (pend[k] && !list.some((r) => r.kind === k)) out.push({ kind: k, n: 1, mine: true, names: me ? [me] : [] })
  return out.filter((r) => r.n > 0)
}

/** Một tin: chữ, cảm xúc, menu sửa và xoá. */
function Message({ L, cm, c, canDelete, onGone }: { L: UiLang; cm: Comments; c: Reply; canDelete: boolean; onGone?: () => void }) {
  const [mode, setMode] = useState<'read' | 'edit' | 'delete'>('read')
  const [text, setText] = useState('')
  const [pick, setPick] = useState(false)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<SendError | null>(null)
  const run = async (p: ReturnType<Comments['remove']>) => {
    setBusy(true)
    setErr(null)
    const r = await p
    setBusy(false)
    if (!r.ok) setErr(r.error)
    return r.ok
  }
  const save = async () => {
    const t = text.trim()
    if (!t || busy) return
    if (t === c.body || (await run(cm.edit(c.id, t)))) setMode('read')
  }
  // Cảm xúc hiện ngay khi bấm, không chờ máy chủ và không bị chặn khi đang lưu việc khác; gửi hỏng thì trở lại như cũ.
  const [pend, setPend] = useState<Partial<Record<ReactionKind, boolean>>>({})
  const reactions = withPending(c.reactions, pend, cm.name.trim())
  const react = async (k: ReactionKind) => {
    setPick(false)
    if (k in pend) return
    const on = !c.reactions.find((r) => r.kind === k)?.mine
    setPend((p) => ({ ...p, [k]: on }))
    setErr(null)
    const r = await cm.react(c.id, k, on)
    if (!r.ok) setErr(r.error)
    setPend((p) => Object.fromEntries(Object.entries(p).filter(([x]) => x !== k)))
  }
  return (
    <div
      className="flex gap-2.5"
      data-testid="c-msg"
      onKeyDown={(e) => {
        // Esc khi đang sửa: chỉ thoát việc sửa, không đóng cả khung.
        if (e.key !== 'Escape' || mode === 'read' || composing(e)) return
        e.stopPropagation()
        setMode('read')
      }}
    >
      <Avatar t={c} />
      <div className="grid min-w-0 flex-1 gap-1">
        <div className="flex min-h-7 items-center gap-1.5">
          <b className="min-w-0 truncate text-sm font-semibold">{c.name}</b>
          {c.staff && <Badge variant="secondary">{JS(L, 'cStaff')}</Badge>}
          <span className="flex-none text-xs text-muted-foreground tabular-nums">{when(L, c.at)}</span>
          <span className="ml-auto flex flex-none">
            <Popover open={pick} onOpenChange={setPick}>
              <PopoverTrigger render={<Button variant="ghost" size="icon-xs" className="text-muted-foreground" aria-label={JS(L, 'cReact')} title={JS(L, 'cReact')} data-testid="c-react" />}>
                <SmilePlus />
              </PopoverTrigger>
              <PopoverContent align="end" className="w-auto flex-row gap-1 p-1.5" aria-label={JS(L, 'cReact')}>
                {REACTIONS.map((k) => {
                  const I = ICON[k]
                  return (
                    <Button key={k} variant="ghost" size="icon-sm" aria-label={JS(L, R(k))} title={JS(L, R(k))} onClick={() => void react(k)} data-testid={`c-react-${k}`}>
                      <I />
                    </Button>
                  )
                })}
              </PopoverContent>
            </Popover>
            {(c.mine || canDelete) && (
              <DropdownMenu>
                <DropdownMenuTrigger render={<Button variant="ghost" size="icon-xs" className="text-muted-foreground" aria-label={JS(L, 'cMore')} title={JS(L, 'cMore')} data-testid="c-more" />}>
                  <Ellipsis />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {c.mine && (
                    <DropdownMenuItem
                      data-testid="c-edit"
                      onClick={() => {
                        setText(c.body)
                        setMode('edit')
                      }}
                    >
                      <Pencil />
                      {JS(L, 'cEdit')}
                    </DropdownMenuItem>
                  )}
                  {canDelete && (
                    <DropdownMenuItem variant="destructive" data-testid="c-del" onClick={() => setMode('delete')}>
                      <Trash2 />
                      {JS(L, 'cDelete')}
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </span>
        </div>
        {mode === 'edit' ? (
          <>
            <Body autoFocus value={text} onChange={(e) => setText(e.target.value)} aria-label={JS(L, 'cEdit')} data-testid="c-edit-body" onSend={() => void save()} />
            <div className="flex justify-end gap-2 pt-1">
              <Button variant="ghost" size="sm" onClick={() => setMode('read')}>
                {JS(L, 'cCancel')}
              </Button>
              <Button size="sm" disabled={!text.trim() || busy} onClick={() => void save()} data-testid="c-edit-ok">
                {JS(L, 'cSave')}
              </Button>
            </div>
          </>
        ) : (
          <p className="text-sm break-words whitespace-pre-wrap">
            {c.body}
            {c.edited && <span className="ml-1.5 text-xs text-muted-foreground">({JS(L, 'cEdited')})</span>}
          </p>
        )}
        {mode === 'delete' && (
          <div role="alertdialog" aria-label={JS(L, 'cDeleteSure')} className="flex flex-wrap items-center justify-end gap-2 pt-1">
            <span className="mr-auto text-sm font-medium">{JS(L, 'cDeleteSure')}</span>
            <Button variant="ghost" size="sm" onClick={() => setMode('read')}>
              {JS(L, 'cCancel')}
            </Button>
            <Button autoFocus variant="destructive" size="sm" disabled={busy} onClick={() => void run(cm.remove(c.id)).then((ok) => ok && onGone?.())} data-testid="c-del-ok">
              {JS(L, 'cDelete')}
            </Button>
          </div>
        )}
        {reactions.length > 0 && (
          <div className="flex flex-wrap gap-1 pt-0.5">
            {reactions.map((r) => {
              const I = ICON[r.kind]
              return (
                <Button
                  key={r.kind}
                  variant={r.mine ? 'secondary' : 'outline'}
                  size="xs"
                  aria-pressed={r.mine}
                  aria-label={`${JS(L, R(r.kind))}: ${r.n}`}
                  title={[JS(L, R(r.kind)), r.names.join(', ')].filter(Boolean).join(': ')}
                  onClick={() => void react(r.kind)}
                  data-testid={`c-r-${r.kind}`}
                >
                  <I data-icon="inline-start" className={cn(r.mine && 'text-primary')} />
                  <span className="tabular-nums">{r.n}</span>
                </Button>
              )
            })}
          </div>
        )}
        <Err L={L} e={err} />
      </div>
    </div>
  )
}

/** Loại máy, chiều máy lúc ghim; iPhone dọc là mặc định nên không ghi. */
export const spotText = (L: UiLang, t: Thread) => [t.dev === 'android' && 'Android', t.or === 'land' && JS(L, 'cLand')].filter(Boolean).join(' · ')

/** Một dòng trong danh sách. head: mã và tên màn (danh sách chung). */
export function ThreadRow({ L, cm, t, head, on, testid, onPick, onHover }: { L: UiLang; cm: Comments; t: Thread; head?: ReactNode; on?: boolean; testid: string; onPick: () => void; onHover?: (on: boolean) => void }) {
  const fresh = cm.unread(t)
  return (
    <button
      type="button"
      onClick={onPick}
      onPointerEnter={() => onHover?.(true)}
      onPointerLeave={() => onHover?.(false)}
      data-testid={testid}
      data-id={t.id}
      aria-current={on || undefined}
      className={cn('flex w-full items-start gap-3 rounded-2xl p-3 text-left outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50', on && 'bg-muted')}
    >
      {t.resolvedBy ? (
        <span className="grid size-7 flex-none place-items-center rounded-full bg-muted text-muted-foreground">
          <Check className="size-3.5" />
        </span>
      ) : (
        <Avatar t={t} />
      )}
      <span className="grid min-w-0 flex-1 gap-1">
        {head}
        <span className="flex items-center gap-2">
          <b className="min-w-0 truncate text-sm font-semibold">{t.name}</b>
          <span className="flex-none text-xs text-muted-foreground tabular-nums">{when(L, lastAt(t))}</span>
          {fresh && <NewDot L={L} className="ml-auto" />}
        </span>
        <span className={cn('line-clamp-2 text-sm break-words', fresh && 'font-medium')}>{t.body}</span>
        {(cm.internal || t.resolvedBy || t.replies.length > 0 || spotText(L, t)) && (
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
            {cm.internal && <ScopeBadge L={L} scope={t.scope} />}
            {spotText(L, t) && <span>{spotText(L, t)}</span>}
            {t.replies.length > 0 && <span>{JS(L, 'cReplies', t.replies.length)}</span>}
            {t.resolvedBy && <span>{JS(L, 'cDone')}</span>}
          </span>
        )}
      </span>
    </button>
  )
}

/** Trả lời đang viết dở, giữ lại khi đóng khung rồi mở lại. */
const unsent = new Map<string, string>()

/** Cả chuỗi trong khung cạnh ghim: đã xử lý, chưa đọc, chép link, các tin, ô trả lời. */
export function ThreadView({ L, cm, t, onClose, link, note }: { L: UiLang; cm: Comments; t: Thread; onClose: () => void; link: string; note?: ReactNode }) {
  const [text, setTextState] = useState(() => unsent.get(t.id) ?? '')
  const setText = (v: string) => {
    if (v) unsent.set(t.id, v)
    else unsent.delete(t.id)
    setTextState(v)
  }
  const [err, setErr] = useState<SendError | null>(null)
  const [copied, setCopied] = useState(false)
  // Đang mở thì mọi tin, kể cả tin vừa tới, coi như đã đọc.
  const { markRead } = cm
  const last = lastAt(t)
  useEffect(() => {
    markRead([t])
    // Chỉ khi mở hoặc có tin mới: "Đánh dấu chưa đọc" không bị ghi đè ngay.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [t.id, last])
  const where = spotText(L, t)
  return (
    <section data-testid="c-thread" data-id={t.id} aria-label={`${JS(L, 'cTitle')}: ${t.name}`} className="grid gap-3">
      <header className="flex items-center gap-1">
        <Button
          variant="outline"
          size="sm"
          className="mr-auto"
          onClick={() => {
            setErr(null)
            void cm.resolve(t.id, !t.resolvedBy).then((r) => !r.ok && setErr(r.error))
          }}
          data-testid="c-resolve"
        >
          {t.resolvedBy ? <RotateCcw data-icon="inline-start" /> : <Check data-icon="inline-start" />}
          {JS(L, t.resolvedBy ? 'cReopen' : 'cResolve')}
        </Button>
        {cm.canUnread(t) && (
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={JS(L, 'cUnread')}
            title={JS(L, 'cUnread')}
            data-testid="c-unread"
            onClick={() => {
              cm.markUnread(t)
              onClose()
            }}
          >
            <Mail />
          </Button>
        )}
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
      {(cm.internal || where || t.resolvedBy) && (
        <p className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          {cm.internal && <ScopeBadge L={L} scope={t.scope} />}
          {where && <span>{where}</span>}
          {t.resolvedBy && <span>{JS(L, 'cDoneBy').replace('{t}', t.resolvedBy)}</span>}
        </p>
      )}
      {note}
      <Message L={L} cm={cm} c={t} canDelete={cm.internal || (t.mine && !t.replies.length)} onGone={onClose} />
      {t.replies.map((r) => (
        <Message key={r.id} L={L} cm={cm} c={r} canDelete={cm.internal || r.mine} />
      ))}
      <Err L={L} e={err} />
      <div className="border-t pt-3">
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
      </div>
    </section>
  )
}

/** Sắp xếp và lọc danh sách, dùng chung cho danh sách của màn và danh sách mọi màn. */
export function useListPrefs(cm: Comments) {
  const [sort, setSort] = useState<'new' | 'unread'>('new')
  const [mine, setMine] = useState(false)
  return {
    sort,
    setSort,
    mine,
    setMine,
    /** "Của tôi" như Figma: mình viết, hoặc mình đã trả lời. */
    apply: (ts: Thread[]) =>
      ts
        .filter((t) => !mine || t.mine || t.replies.some((r) => r.mine))
        .sort((a, b) => (sort === 'unread' ? Number(cm.unread(b)) - Number(cm.unread(a)) : 0) || lastAt(b) - lastAt(a)),
  }
}

export function ListMenu({ L, cm, prefs, threads }: { L: UiLang; cm: Comments; prefs: ReturnType<typeof useListPrefs>; threads: Thread[] }) {
  const on = prefs.mine || prefs.sort !== 'new'
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant={on ? 'secondary' : 'ghost'} size="icon" aria-label={JS(L, 'cSort')} title={JS(L, 'cSort')} data-testid="c-menu" />}>
        <ArrowDownUp />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuRadioGroup value={prefs.sort} onValueChange={(v) => prefs.setSort(v as 'new' | 'unread')}>
          <DropdownMenuRadioItem value="new">{JS(L, 'cSortNew')}</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="unread" data-testid="c-sort-unread">
            {JS(L, 'cSortUnread')}
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuCheckboxItem checked={prefs.mine} onCheckedChange={prefs.setMine} data-testid="c-mine">
            {JS(L, 'cMine')}
          </DropdownMenuCheckboxItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem disabled={!threads.some(cm.unread)} onClick={() => cm.markRead(threads)} data-testid="c-read-all">
          <Check />
          {JS(L, 'cReadAll')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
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
  const prefs = useListPrefs(cm)
  const rows = prefs.apply(is(status))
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
        <ListMenu L={L} cm={cm} prefs={prefs} threads={scoped} />
        <Button autoFocus variant="ghost" size="icon" aria-label={JS(L, 'close')} onClick={onClose} data-testid="c-list-x">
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
            <ThreadRow
              L={L}
              cm={cm}
              t={t}
              testid="c-row"
              onPick={() => onPick(t)}
              head={
                <span className="flex min-w-0 items-baseline gap-2 text-xs text-muted-foreground">
                  <b className="flex-none font-semibold tabular-nums">{t.screen.toUpperCase()}</b>
                  <span className="truncate">{screenTitle(t.screen)}</span>
                </span>
              }
            />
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
