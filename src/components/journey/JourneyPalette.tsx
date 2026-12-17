'use client'

// Bảng lệnh ⌘K của Toàn cảnh luồng (như ui-journey-review): tìm mờ (fuzzy) theo mã, tên màn, tên nhánh, cùng các lệnh xem.
// Enter: bay tới màn; Shift + Enter: mở thẳng màn chi tiết.
import { useEffect, useMemo, useRef, useState } from 'react'
import { CornerDownLeft, Search } from 'lucide-react'
import { cn } from '@/lib/utils'

export type PalItem = { key: string; kind: 'screen' | 'action'; code?: string; title: string; meta?: string; run: (detail: boolean) => void }

/** Bỏ dấu tiếng Việt để gõ "moi" vẫn ra "mời". */
const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd')

/** Điểm khớp mờ: các ký tự của truy vấn xuất hiện theo thứ tự; liền nhau và ở đầu từ được cộng điểm. */
function score(q: string, s: string) {
  if (!q) return 1
  const h = fold(s)
  const at = h.indexOf(q)
  if (at >= 0) return 1000 - at * 2 - h.length * 0.1 + (at === 0 || /[\s/:（「]/.test(h[at - 1] ?? ' ') ? 50 : 0)
  let i = 0
  let sc = 0
  let run = 0
  for (let j = 0; j < h.length && i < q.length; j++) {
    if (h[j] === q[i]) {
      i++
      run++
      sc += 4 + run * 3
    } else run = 0
  }
  return i === q.length ? sc : -1
}

export function JourneyPalette({ items, placeholder, hint, empty, groups, onClose }: { items: PalItem[]; placeholder: string; hint: string; empty: string; groups: [string, string]; onClose: () => void }) {
  const [q, setQ] = useState('')
  const [i, setI] = useState(0)
  const input = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const res = useMemo(() => {
    const n = fold(q.trim())
    return items
      .map((it) => ({ it, s: Math.max(score(n, `${it.code ?? ''} ${it.title}`), score(n, it.meta ?? '') - 200) }))
      .filter((x) => x.s >= 0)
      .sort((a, b) => (n ? b.s - a.s : 0))
      .slice(0, n ? 40 : 60)
      .map((x) => x.it)
  }, [q, items])
  useEffect(() => {
    input.current?.focus()
  }, [])
  useEffect(() => {
    list.current?.querySelector('[aria-selected=true]')?.scrollIntoView({ block: 'nearest' })
  }, [i, res])
  const run = (it: PalItem | undefined, detail: boolean) => {
    if (!it) return
    onClose()
    it.run(detail)
  }
  const screens = res.filter((r) => r.kind === 'screen')
  const actions = res.filter((r) => r.kind === 'action')
  const ordered = [...screens, ...actions]
  const row = (it: PalItem) => {
    const k = ordered.indexOf(it)
    return (
      <li key={it.key} id={`jp-${it.key}`} role="option" aria-selected={k === i}>
        <button
          type="button"
          tabIndex={-1}
          data-testid="j-pal-item"
          data-key={it.key}
          onMouseMove={() => setI(k)}
          onClick={(e) => run(it, e.shiftKey)}
          className={cn('flex min-h-11 w-full items-center gap-3 rounded-2xl px-3 py-2 text-left text-sm', k === i && 'bg-muted')}
        >
          {it.code && <b className="w-9 flex-none text-xs tabular-nums text-muted-foreground">{it.code}</b>}
          {/* v3.09: màn hẹp thì nhánh xuống dòng dưới tên màn; màn rộng thì nằm bên phải, cắt gọn trong dòng. */}
          <span className="flex min-w-0 flex-1 flex-col sm:flex-row sm:items-center sm:gap-3">
            <span className="truncate sm:min-w-0 sm:flex-1">{it.title}</span>
            {it.meta && (
              <span className="truncate text-xs text-muted-foreground sm:max-w-[45%] sm:min-w-0 sm:shrink sm:text-right" title={it.meta}>
                {it.meta}
              </span>
            )}
          </span>
          {k === i && <CornerDownLeft className="size-3.5 flex-none text-muted-foreground" aria-hidden />}
        </button>
      </li>
    )
  }
  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center p-4 pt-[12vh]" data-testid="j-pal" data-noscroll>
      <div aria-hidden className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={onClose} />
      <div role="dialog" aria-modal="true" aria-label={placeholder} className="relative grid max-h-[min(560px,76vh)] w-full max-w-2xl grid-rows-[auto_minmax(0,1fr)_auto] overflow-hidden rounded-4xl bg-popover text-popover-foreground shadow-xl ring-1 ring-foreground/5">
        <label className="flex items-center gap-3 border-b px-5">
          <Search className="size-4 flex-none text-muted-foreground" aria-hidden />
          <input
            ref={input}
            data-testid="j-pal-input"
            role="combobox"
            aria-expanded="true"
            aria-controls="j-pal-list"
            aria-activedescendant={ordered[i] ? `jp-${ordered[i].key}` : undefined}
            aria-label={placeholder}
            placeholder={placeholder}
            autoComplete="off"
            spellCheck={false}
            value={q}
            onChange={(e) => {
              setQ(e.target.value)
              setI(0)
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault()
                setI((x) => Math.min(ordered.length - 1, x + 1))
              } else if (e.key === 'ArrowUp') {
                e.preventDefault()
                setI((x) => Math.max(0, x - 1))
              } else if (e.key === 'Enter') {
                e.preventDefault()
                run(ordered[i], e.shiftKey)
              } else if (e.key === 'Escape') {
                e.preventDefault()
                onClose()
              }
            }}
            className="h-14 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
          />
        </label>
        <ul ref={list} id="j-pal-list" role="listbox" aria-label={placeholder} className="grid grid-cols-[minmax(0,1fr)] content-start overflow-x-hidden overflow-y-auto p-2">
          {ordered.length === 0 && <li className="px-3 py-6 text-center text-sm text-muted-foreground">{empty}</li>}
          {screens.length > 0 && (
            <li role="presentation" className="px-3 pt-1 pb-1 text-xs font-medium text-muted-foreground">
              {groups[0]}
            </li>
          )}
          {screens.map(row)}
          {actions.length > 0 && (
            <li role="presentation" className="px-3 pt-3 pb-1 text-xs font-medium text-muted-foreground">
              {groups[1]}
            </li>
          )}
          {actions.map(row)}
        </ul>
        <p className="border-t px-5 py-2.5 text-xs text-muted-foreground">{hint}</p>
      </div>
    </div>
  )
}
