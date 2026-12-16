'use client'
// Bảng 参加者 (partsSheet của v2.29, phase 2: P16, P17): số người trên sân khấu, tab 出演中 / 視聴者, tìm người xem để mời.
// Dòng chạy hết bề ngang, nội dung ở lề 16 bằng padding (không lề âm trong vùng cuộn, v2.16).
import { MicOff, Search, UserX, X } from 'lucide-react'
import type { ReactNode } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Alert, AlertTitle } from '@/components/ui/alert'
import { Info } from 'lucide-react'
import { FANS } from '@/data/live-sample'
import { displayName, tr, type AppKey } from '@/i18n/app'
import { liveActions } from '@/lib/sim/actions'
import { usePhoneEnv, useSim } from '@/lib/sim/context'
import { slotsLeft, type SimState } from '@/lib/sim/types'
import { SwitchMark } from '../parts/SwitchMark'

type SimTab = SimState['tab']
import { cn } from '@/lib/utils'
import { Sheet } from './Sheet'

type Acts = ReturnType<typeof liveActions>

/** Số người xem gọn: 1.2k (numK của v2.29). */
const numK = (n: number) => (n >= 10000 ? Math.round(n / 1000) + 'k' : n >= 1000 ? (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k' : String(n))

export function Avatar({ name }: { name: string }) {
  return (
    <span
      aria-hidden
      className="ph-fill size-8 shrink-0 rounded-full bg-muted"
      style={{ backgroundImage: `url(/assets/ph-av-${name.toLowerCase()}.webp)` }}
      data-testid="avatar"
    />
  )
}

function Row({ name, title, desc, end, testId }: { name: string; title: ReactNode; desc?: ReactNode; end?: ReactNode; testId?: string }) {
  return (
    <div className="flex w-full items-center gap-3.5 px-4 py-[15px]" data-testid={testId}>
      <Avatar name={name} />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="flex min-w-0 items-center gap-1.5 text-base leading-[22px] font-medium">{title}</span>
        {desc && <span className="text-sm leading-5 text-muted-foreground">{desc}</span>}
      </div>
      {end && <div className="flex shrink-0 items-center gap-2">{end}</div>}
    </div>
  )
}

const Sec = ({ children }: { children: ReactNode }) => (
  <div className="mx-4 pt-[13.65px] pb-[5.46px] text-xs leading-[17.14px] font-medium text-muted-foreground">{children}</div>
)

export function PartsSheet({ a }: { a: Acts }) {
  const { lang, land } = usePhoneEnv()
  const t = (k: AppKey, ...v: (string | number)[]) => tr(lang, k, ...v)
  const hosts = useSim((x) => x.hosts)
  const pending = useSim((x) => x.pending)
  const tab = useSim((x) => x.tab)
  const vq = useSim((x) => x.vq)
  const viewers = useSim((x) => x.viewers)
  const left = useSim(slotsLeft)
  const reqOn = useSim((x) => x.prop === 'req')
  const requestsOpen = useSim((x) => x.requestsOpen)
  const requests = useSim((x) => x.requests)
  const full = left <= 0
  const n = hosts.length

  // Người xem chưa lên sân khấu, chưa được mời; người vào sau ở trên (thứ tự máy chủ trả về).
  const all = FANS.filter((f) => !hosts.some((h) => h.name === f) && !pending.some((p) => p.name === f)).reverse()
  const q = vq.trim().toLowerCase()
  const mark = (s: string) => {
    const i = q ? s.toLowerCase().indexOf(q) : -1
    if (i < 0) return s
    return (
      <>
        {s.slice(0, i)}
        <mark className="rounded-[2.73px] bg-primary/18 px-px text-inherit">{s.slice(i, i + q.length)}</mark>
        {s.slice(i + q.length)}
      </>
    )
  }
  const inviteBtn = (f: string) => (
    <Button variant="outline" size="sm" disabled={full} onClick={() => a.invite(f)} data-testid="invite">
      {t('invite')}
    </Button>
  )
  const viewerRow = (f: string) => <Row key={f} name={f} title={<span className="truncate">{mark(displayName(f, lang))}</span>} end={inviteBtn(f)} testId="viewer-row" />

  const pendingRows = pending.map((p) => (
    <Row
      key={p.name}
      name={p.name}
      title={<span className="truncate">{displayName(p.name, lang)}</span>}
      desc={t('inviting', p.left)}
      testId="pending-row"
      end={
        <Button variant="secondary" size="sm" onClick={() => a.withdraw(p.name)} data-testid="withdraw">
          {t('withdraw')}
        </Button>
      }
    />
  ))
  const fullAlert = full && (
    <div className="mx-4 mt-2">
      <Alert role="status" className="w-auto">
        <Info />
        <AlertTitle className="text-base leading-[22px]">{t('stageFull12')}</AlertTitle>
      </Alert>
    </div>
  )

  let body: ReactNode
  if (tab === 'req' && reqOn)
    // P7: công tắc nhận yêu cầu (Item muted), lời mời đang chờ, rồi các yêu cầu: × từ chối, 招待 mời.
    body = (
      <>
        <button
          type="button"
          role="switch"
          aria-checked={requestsOpen}
          onClick={a.toggleReq}
          className="mx-4 flex w-[calc(100%-32px)] items-center gap-3.5 rounded-[18px] border border-transparent bg-muted/50 px-4 py-3.5 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          data-testid="req-toggle"
        >
          <span className="flex min-w-0 flex-1 flex-col gap-1">
            <span className="text-base leading-[22px] font-medium">{t('acceptReq')}</span>
            <span className="text-sm leading-5 text-muted-foreground">{t('acceptReqSub')}</span>
          </span>
          <SwitchMark on={requestsOpen} />
        </button>
        {fullAlert}
        {pendingRows}
        {!requestsOpen ? (
          <p className="p-6 text-center text-sm leading-5 text-muted-foreground">{t('reqOff')}</p>
        ) : !requests.length && !pending.length ? (
          <p className="p-6 text-center text-sm leading-5 text-muted-foreground">{t('noReq')}</p>
        ) : (
          requests.map((r) => (
            <Row
              key={r.name}
              name={r.name}
              title={<span className="truncate">{displayName(r.name, lang)}</span>}
              desc={t('ago', r.m)}
              testId="req-row"
              end={
                <>
                  <Button variant="outline" size="icon" className="rounded-full" aria-label={lang === 'ja' ? '見送る' : 'Decline'} onClick={() => a.reject(r.name)} data-testid="reject">
                    <X />
                  </Button>
                  <Button size="sm" disabled={full} onClick={() => a.invite(r.name)} data-testid="req-invite">
                    {t('invite')}
                  </Button>
                </>
              }
            />
          ))
        )}
      </>
    )
  else if (tab === 'on')
    body = hosts.map((h) => (
      <Row
        key={h.id}
        name={h.name}
        testId="on-row"
        title={
          <>
            <span className="truncate">{h.self ? t('you') : displayName(h.name, lang)}</span>
            {h.guest && <Badge>GUEST</Badge>}
          </>
        }
        desc={t(h.guest ? 'guestRole' : 'artistRole')}
        end={
          h.guest ? (
            <>
              <Button variant="outline" size="icon" aria-label="mute" disabled={!h.mic} onClick={() => a.muteGuestId(h.id)}>
                <MicOff />
              </Button>
              <Button variant="destructive" size="icon" aria-label="remove" onClick={() => a.removeGuestId(h.id)}>
                <UserX />
              </Button>
            </>
          ) : !h.self && !h.mic ? (
            <MicOff className="size-4 text-muted-foreground" aria-label={t('micOff')} />
          ) : undefined
        }
      />
    ))
  else {
    const hit = q ? all.filter((f) => displayName(f, lang).toLowerCase().includes(q)) : all
    body = (
      <>
        <div className="sticky top-0 z-2 bg-popover px-4 pb-[8.19px]">
          <label className="flex h-11 items-center rounded-[26px] border border-transparent bg-input/50">
            <Search aria-hidden className="ml-3 size-4 shrink-0 text-muted-foreground" />
            <input
              type="search"
              value={vq}
              onChange={(e) => a.setVq(e.target.value)}
              placeholder={t('vqPh')}
              aria-label={t('vqPh')}
              autoComplete="off"
              enterKeyHint="search"
              className="h-full min-w-0 flex-1 bg-transparent px-0.5 text-base outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden"
              data-testid="vq"
            />
            {vq && (
              <Button variant="ghost" size="icon" className="mr-[4px] rounded-full [&_svg]:size-3.5!" aria-label={t('closeL')} onClick={() => a.setVq('')} data-testid="vq-clear">
                <X />
              </Button>
            )}
          </label>
        </div>
        {q ? (
          hit.length ? (
            <>
              <Sec>{t('vResults', hit.length)}</Sec>
              {hit.map(viewerRow)}
            </>
          ) : (
            <div className="flex flex-col items-center gap-2 px-6 py-10 text-center" data-testid="vq-empty">
              <span className="grid size-10 place-items-center rounded-[10px] bg-muted">
                <Search className="size-[22px]" />
              </span>
              <h3 className="text-base leading-[22px] font-medium">{t('vNone', vq.trim())}</h3>
              <p className="text-sm leading-5 text-muted-foreground">{t('vNoneSub')}</p>
            </div>
          )
        ) : (
          <>
            {fullAlert}
            {pending.length > 0 && (
              <>
                <Sec>{t('invitingSec')}</Sec>
                {pendingRows}
              </>
            )}
            <Sec>{t('vSortNew')}</Sec>
            {all.map(viewerRow)}
          </>
        )}
      </>
    )
  }

  const tabBtn = (v: SimTab, label: ReactNode) => (
    <button
      type="button"
      role="tab"
      aria-selected={tab === v}
      tabIndex={tab === v ? 0 : -1}
      onClick={() => a.tab(v)}
      className={cn(
        'h-11 flex-1 rounded-full border border-transparent px-3 py-1 text-sm font-medium transition-colors',
        tab === v ? 'bg-background text-foreground shadow-sm' : 'text-foreground/60',
      )}
      data-testid={`tab-${v}`}
    >
      {label}
    </button>
  )

  return (
    <Sheet label={t('participants')} onClose={a.close} testId="parts" className={land ? 'h-[calc(100%-16px)]' : 'h-[calc((100%-24.5px)*0.8)]'}>
      <header className="flex flex-none flex-col items-center gap-1.5 px-4 py-4 text-center">
        <h2 className="text-[17px] leading-[22px] font-semibold">{t('participants')}</h2>
        <span className="text-sm leading-5 text-muted-foreground" data-testid="parts-count">
          {t('stage')} <b className="font-medium text-foreground">{n}/12</b>
          {left > 0 && left <= 2 && (
            <Badge variant="secondary" className="ml-1.5">
              {t('spotsLeft', left)}
            </Badge>
          )}
        </span>
      </header>
      <div className="mx-4 flex-none">
        <nav role="tablist" aria-label={t('participants')} className="flex w-full rounded-full bg-muted p-1">
          {tabBtn('on', `${t('tabOn')} ${n}`)}
          {reqOn && tabBtn('req', `${t('tabReq')} ${requestsOpen ? requests.length : 0}`)}
          {tabBtn(
            'view',
            <>
              {t('tabView')} <span className="text-muted-foreground">{numK(viewers)}</span>
            </>,
          )}
        </nav>
      </div>
      <section className="min-h-0 flex-1 overflow-y-auto [scrollbar-width:none]" data-testid="parts-body">
        {body}
      </section>
    </Sheet>
  )
}
