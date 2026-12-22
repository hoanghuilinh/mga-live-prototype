'use client'

import Link from 'next/link'
import { useId, useMemo, useState } from 'react'
import { MessageSquare, ChevronsUpDown, Search, Workflow } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { CASES, memberNames, phaseGroups } from '@/cases/registry'
import { JS } from '@/components/journey/strings'
import { ui, type UiLang } from '@/i18n/ui'
import { caseHref, type Phase, type ViewState } from '@/lib/url-state'
import { cn } from '@/lib/utils'

function Logo({ n }: { n?: number }) {
  return (
    <span aria-hidden className="relative size-8 flex-none bg-[url(/assets/mga-logo.png)] bg-contain bg-center bg-no-repeat">
      {n && (
        <i className="absolute -right-1 -bottom-1 h-4 min-w-4 rounded-full bg-foreground px-1 text-center text-[10px] leading-4 font-bold text-background not-italic">
          {n}
        </i>
      )}
    </span>
  )
}

type Props = {
  current: string
  view: ViewState
  lang: UiLang
  onPhase: (p: Phase) => void
  onNavigate?: () => void
  /** Số bình luận chưa xử lý theo case (v3.20). */
  notes?: Record<string, number>
}

export function Sidebar({ current, view, lang, onPhase, onNavigate, notes }: Props) {
  const [q, setQ] = useState('')
  const uid = useId()
  const ja = lang === 'ja'
  const groups = useMemo(() => phaseGroups(view.phase), [view.phase])
  const needle = q.trim().toLowerCase()

  const match = (id: string) => {
    if (!needle) return true
    const c = CASES[id]
    const hay = [id, c.title.vi, c.title.ja, memberNames(ja ? c.title.ja : c.title.vi, ja), c.summary?.sp, ...(c.summary?.ja ?? []), ...(c.summary?.en ?? [])]
      .join(' ')
      .toLowerCase()
    return hay.includes(needle)
  }
  const visible = groups.map((g) => ({ ...g, items: g.items.filter((x) => match(x.id)) })).filter((g) => g.items.length)

  return (
    <nav aria-label={ui(lang, 'sideLabel')} className="flex h-full flex-col">
      <header className="flex flex-col gap-2 px-3 pt-3 pb-1">
        <DropdownMenu>
          <DropdownMenuTrigger
            data-testid="phase-trigger"
            className="flex w-full items-center gap-2.5 rounded-2xl px-2 py-1.5 text-left outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/30"
          >
            <Logo />
            <span className="grid min-w-0 flex-1">
              <b className="text-sm leading-tight font-semibold">{ui(lang, view.phase === 2 ? 'ph2' : 'ph1')}</b>
              <small className="text-xs text-muted-foreground">MGA Live multi-host</small>
            </span>
            <ChevronsUpDown className="size-4 text-muted-foreground" />
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-72">
            <DropdownMenuGroup>
              <DropdownMenuLabel>{ui(lang, 'phMenuT')}</DropdownMenuLabel>
              <DropdownMenuRadioGroup value={String(view.phase)} onValueChange={(v) => onPhase(v === '2' ? 2 : 1)}>
                {([1, 2] as const).map((n) => (
                  <DropdownMenuRadioItem key={n} value={String(n)} data-testid={`phase-${n}`} className="gap-2.5 py-2">
                    <Logo n={n} />
                    <span className="grid min-w-0 flex-1 leading-snug">
                      <b className="text-sm font-semibold">{ui(lang, n === 2 ? 'ph2' : 'ph1')}</b>
                      <small className="text-xs text-muted-foreground">{ui(lang, n === 2 ? 'ph2T' : 'ph1T')}</small>
                    </span>
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
        <InputGroup>
          <InputGroupAddon>
            <Search />
          </InputGroupAddon>
          <InputGroupInput
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={ui(lang, 'search')}
            aria-label={ui(lang, 'search')}
            autoComplete="off"
          />
        </InputGroup>
        <Link
          href={`/journey${view.lang === 'en' || view.phase === 2 ? `?${[view.lang === 'en' && 'lang=en', view.phase === 2 && 'phase=2'].filter(Boolean).join('&')}` : ''}`}
          data-testid="journey-link"
          className="flex min-h-9 items-center gap-2.5 rounded-xl px-3 text-sm font-medium outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/30"
        >
          <Workflow className="size-4 text-muted-foreground" />
          {ui(lang, 'journey')}
        </Link>
      </header>
      <div className="flex-1 overflow-y-auto px-2 pb-6" data-testid="case-list">
        {visible.length === 0 && <p className="px-3 py-4 text-sm text-muted-foreground">{ui(lang, 'noResult')}</p>}
        {visible.map((g) => (
          <div key={g.index} role="group" aria-labelledby={`${uid}-g${g.index}`}>
            <h3 id={`${uid}-g${g.index}`} className="px-3 pt-4 pb-1.5 text-xs font-medium text-muted-foreground">
              {ja ? g.name.ja : g.name.vi}
            </h3>
            <ul className="flex flex-col gap-0.5">
              {g.items.map(({ id }) => {
                const on = id === current
                const c = CASES[id]
                return (
                  <li key={id}>
                    <Link
                      href={caseHref(id, view)}
                      onClick={onNavigate}
                      aria-current={on ? 'page' : undefined}
                      className={cn(
                        'flex min-h-8 items-start gap-2.5 rounded-xl px-3 py-[7px] text-sm outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/30',
                        on && 'bg-muted font-medium',
                      )}
                    >
                      <span className={cn('min-w-7 pt-px text-xs tabular-nums', on ? 'text-foreground' : 'text-muted-foreground')}>
                        {id.toUpperCase()}
                      </span>
                      <span className="flex-1">{memberNames(ja ? c.title.ja : c.title.vi, ja)}</span>
                      {!!notes?.[id] && (
                        <span data-testid="side-notes" aria-label={JS(lang, 'cCount', notes[id])} className="flex h-5 flex-none items-center gap-1 rounded-full bg-primary px-1.5 text-xs font-semibold text-primary-foreground tabular-nums">
                          <MessageSquare className="size-3" />
                          {notes[id]}
                        </span>
                      )}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </div>
    </nav>
  )
}
