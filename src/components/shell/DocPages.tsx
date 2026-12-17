'use client'

// Trang tài liệu F1 đến F4 (docHTML, logHTML, mapHTML, pairHTML của v2.29).
import Link from 'next/link'
import { useState } from 'react'
import { ChevronRight, Workflow } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { getCase, groupOf, memberNames } from '@/cases/registry'
import { CHANGELOG } from '@/data/changelog'
import { DECISIONS } from '@/data/decisions'
import { enUi } from '@/data/ui-glossary'
import type { UiLang } from '@/i18n/ui'
import { caseHref, type ViewState } from '@/lib/url-state'
import { cn } from '@/lib/utils'

type P = { id: string; view: ViewState; lang: UiLang }
const J = (lang: UiLang, vi: string, ja: string) => (lang === 'ja' ? ja : enUi(vi))

function Head({ id, view, lang, title, lead }: P & { title: string; lead: string }) {
  const g = groupOf(id, view.phase)
  return (
    <div className="mb-5">
      {g && <p className="mb-1 text-sm text-muted-foreground">{lang === 'ja' ? g.name.ja : g.name.vi}</p>}
      <h2 className="mb-2 text-2xl font-semibold tracking-tight">{title}</h2>
      <p className="max-w-prose text-muted-foreground">{lead}</p>
    </div>
  )
}

/** Bảng có tiêu đề cột; màn hẹp thì mỗi dòng thành một khối, nhãn cột hiện trên từng ô (.doc-t của v2.29). */
function Table({ head, widths, rows }: { head: string[]; widths: (string | undefined)[]; rows: React.ReactNode[][] }) {
  return (
    <div className="w-full overflow-x-auto" data-testid="doc-table">
      <table className="w-full text-sm max-md:block">
        <thead className="max-md:hidden">
          <tr className="border-b">
            {head.map((h, i) => (
              <th key={h} className="h-10 px-3 text-left align-middle font-medium whitespace-nowrap" style={{ width: widths[i] }}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="max-md:block">
          {rows.map((r, i) => (
            <tr key={i} className="border-b last:border-0 max-md:block max-md:py-2.5">
              {r.map((cell, j) => (
                <td key={j} className="min-w-24 p-3 align-top whitespace-normal max-md:block max-md:min-w-0 max-md:px-3 max-md:py-0.5">
                  <span className="hidden text-xs text-muted-foreground max-md:block">{head[j]}</span>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function CaseChip({ code, view }: { code: string; view: ViewState }) {
  const id = code.toLowerCase().split('–')[0]
  const ok = !!getCase(id)
  const cls =
    'inline-flex h-7 items-center rounded-full border bg-background px-2.5 text-xs font-medium tabular-nums hover:bg-accent hover:text-accent-foreground'
  return ok ? (
    <Link href={caseHref(id, view)} className={cls} data-case={id}>
      {code}
    </Link>
  ) : (
    <span className={cls}>{code}</span>
  )
}

export function DecisionsDoc(p: P) {
  const { lang, view } = p
  const head = [J(lang, 'Hạng mục', '項目'), J(lang, 'Quyết định', '決定内容'), J(lang, 'Xem case', 'ケース')]
  return (
    <section data-testid="doc" className="max-w-5xl py-2">
      <Head
        {...p}
        title={J(lang, 'Các quyết định đã chốt', '決定事項')}
        lead={J(lang, 'Bảng dưới là các thay đổi so với SRS hiện tại, kèm case trong prototype để xem.', 'SRSからの主な変更点と、プロトタイプで確認できるケースの一覧です。')}
      />
      <Table
        head={head}
        widths={['22%', undefined, '14%']}
        rows={DECISIONS.map((d) => [
          <b key="t">{lang === 'ja' ? d.topic.ja : enUi(d.topic.vi)}</b>,
          lang === 'ja' ? d.text.ja : enUi(d.text.vi),
          <div key="c" className="flex flex-wrap gap-1">
            {d.cases.map((c) => (
              <CaseChip key={c} code={c} view={view} />
            ))}
          </div>,
        ])}
      />
    </section>
  )
}

export function ChangelogDoc(p: P) {
  const { lang } = p
  const ja = lang === 'ja'
  const head = [J(lang, 'Phiên bản', '版'), J(lang, 'Ngày', '日付'), J(lang, 'Case', 'ケース'), J(lang, 'Trước', '変更前'), J(lang, 'Sau', '変更後')]
  return (
    <section data-testid="doc" className="max-w-6xl py-2">
      <Head {...p} title={J(lang, 'Nhật ký thay đổi', '変更履歴')} lead={J(lang, 'Mỗi phiên bản ghi trước và sau cho từng case.', 'バージョンごとの変更前と変更後です。')} />
      <Table
        head={head}
        widths={['8%', '10%', '14%', undefined, undefined]}
        rows={CHANGELOG.map((r) => [
          <b key="v" className="whitespace-nowrap">
            {r[0]}
          </b>,
          r[1],
          ja ? r[5] : r[2],
          <span key="b" className="text-muted-foreground">
            {ja ? r[6] : r[3]}
          </span>,
          ja ? r[7] : r[4],
        ])}
      />
    </section>
  )
}

// Hành trình từng vai trò theo thứ tự thời gian (mapHTML của v2.29).
const MAP: [string, [string, string[]][]][] = [
  [
    'Nghệ sĩ',
    [
      ['Danh sách', ['a1']],
      ['Chuẩn bị', ['a2', 'a3', 'a4', 'a5', 'e5']],
      ['Lên sóng', ['a6', 'e3', 'e4']],
      ['Đang phát', ['a7', 'a8', 'a9', 'a10', 'a16']],
      ['Trong buổi', ['a17', 'a18', 'a19', 'a20', 'a11', 'a13', 'a14', 'a15', 'c2', 'c3', 'c4', 'c5', 'e1', 'e6']],
      ['Kết thúc', ['a12', 'e2']],
    ],
  ],
  [
    'Nghệ sĩ chỉ xem',
    [
      ['Vào xem', ['b1', 'b2', 'b3']],
      ['Tham gia phát', ['a2']],
    ],
  ],
  [
    'Fan',
    [
      ['Danh sách', ['d1', 'd7']],
      ['Vào phòng', ['d11']],
      ['Xem', ['d2', 'd12', 'd16', 'd17', 'd21']],
      ['Lời mời', ['d4', 'd14']],
      ['Trên sân khấu', ['d5', 'd6', 'd13']],
      ['Kết thúc', ['d8']],
    ],
  ],
]
const MJ: Record<string, string> = {
  'Nghệ sĩ': 'アーティスト',
  'Nghệ sĩ chỉ xem': 'アーティスト（視聴のみ）',
  Fan: 'ファン',
  'Danh sách': '一覧',
  'Chuẩn bị': '配信準備',
  'Lên sóng': '配信開始',
  'Đang phát': '配信中',
  'Trong buổi': '配信中のできごと',
  'Kết thúc': '終了',
  'Vào xem': '入室',
  'Tham gia phát': '配信に参加',
  'Vào phòng': '入室中',
  Xem: '視聴',
  'Lời mời': '招待',
  'Trên sân khấu': 'ステージ',
}

export function FlowMapDoc(p: P) {
  const { lang, view } = p
  const ja = lang === 'ja'
  const mj = (t: string) => (ja ? (MJ[t] ?? t) : t)
  const title = (id: string) => {
    const c = getCase(id)
    return c ? memberNames(ja ? c.title.ja : c.title.vi, ja) : id
  }
  return (
    <section data-testid="doc" className="py-2">
      <Head
        {...p}
        title={J(lang, 'Bản đồ luồng', '画面フロー図')}
        lead={J(lang, 'Hành trình của từng vai trò, theo thứ tự thời gian. Bấm một ô để mở case.', '役割ごとの流れを時間順に並べています。ボックスを押すとケースを開きます。')}
      />
      <div className="mb-6 flex flex-wrap items-center gap-3 rounded-2xl bg-muted/60 p-4" data-testid="journey-cta">
        <Workflow aria-hidden className="size-5 text-muted-foreground" />
        <p className="min-w-0 flex-1 text-sm">
          {J(
            lang,
            'Toàn cảnh luồng: mọi màn trên một sơ đồ lớn, có ảnh thật, nhánh trạng thái và lỗi, bấm để chạy thử.',
            '全体フロー：すべての画面を1枚の図で表示します。実際の画面、状態やエラーの分岐を確認でき、押すと動作を試せます。',
          )}
        </p>
        <Link href={`/journey${view.lang === 'en' ? '?lang=en' : ''}`} className={buttonVariants({ size: 'sm' })}>
          {J(lang, 'Mở Toàn cảnh luồng', '全体フローを開く')}
        </Link>
      </div>
      {MAP.map(([who, steps]) => (
        <section key={who} className="mt-6" data-testid="flow-role">
          <h3 className="mb-2.5 text-base font-semibold">{mj(who)}</h3>
          <div className="flex flex-wrap items-stretch gap-2">
            {steps.map(([name, ids], i) => (
              <div key={name + i} className="contents">
                {i > 0 && <ChevronRight aria-hidden className="size-4 self-center text-muted-foreground" />}
                <div className="flex min-w-[150px] flex-col gap-1.5 rounded-[calc(var(--radius)+4px)] border bg-card p-2" data-testid="flow-step">
                  <span className="px-1 text-xs font-semibold text-muted-foreground">
                    {i + 1}. {mj(name)}
                  </span>
                  {ids.map((id) => (
                    <Link
                      key={id}
                      href={caseHref(id, view)}
                      data-case={id}
                      className="flex w-full items-baseline gap-1.5 rounded-[calc(var(--radius)-4px)] bg-background px-2 py-1.5 text-left text-xs leading-[1.35] shadow-[0_0_0_1px_var(--border)] hover:bg-accent hover:text-accent-foreground"
                    >
                      <b className="flex-none tabular-nums">{id.toUpperCase()}</b>
                      {title(id)}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}
    </section>
  )
}

// Cặp màn: máy nghệ sĩ (trái), máy fan (phải) (PAIRS, PJ của v2.29).
const PAIRS: [string, string, string, string][] = [
  ['c2', 'd4', 'Nghệ sĩ mời từ bình luận và fan nhận lời mời', 'アーティストがコメントから招待／ファンが招待を受ける'],
  ['c3', 'd6', 'Nghệ sĩ tắt mic khách và fan bị tắt mic', 'アーティストがゲストのマイクをOFF／ファンのマイクがOFFに'],
  ['c3', 'd13', 'Nghệ sĩ mời rời và fan bị mời rời', 'アーティストが退出させる／ファンが退出させられる'],
  ['a8', 'd2', 'Nghệ sĩ đang phát và fan xem hình ghép', 'アーティストが配信中／ファンが合成映像を視聴'],
  ['a12', 'd8', 'Nghệ sĩ kết thúc và fan thấy buổi live kết thúc', 'アーティストが配信終了／ファンにライブ終了'],
  ['a13', 'd2', 'Nghệ sĩ khác rời và fan vẫn xem', '他のアーティストが退出／ファンは視聴を継続'],
]

export function PairDoc(p: P) {
  const { lang, view } = p
  const ja = lang === 'ja'
  const [i, setI] = useState(0)
  const pr = PAIRS[i]
  const q = `?lang=${view.lang}&dev=${view.dev}`
  return (
    <section data-testid="doc" className="py-2">
      <Head
        {...p}
        title={J(lang, 'Hai máy cạnh nhau', '2台を並べて表示')}
        lead={J(
          lang,
          'Cùng một khoảnh khắc nhìn từ máy nghệ sĩ (trái) và máy fan (phải). Hai máy là hai bản prototype chạy cùng lúc; tương tác ở máy này chưa truyền sang máy kia.',
          '同じ瞬間をアーティストの端末（左）とファンの端末（右）で表示します。2台は別々に動くプロトタイプで、片方の操作はもう片方に反映されません。',
        )}
      />
      <fieldset>
        <legend className="sr-only">{J(lang, 'Cặp màn hình', '組み合わせ')}</legend>
        <div className="flex flex-wrap gap-2">
          {PAIRS.map((x, k) => (
            <label
              key={k}
              className={cn(
                'flex cursor-pointer flex-col items-start gap-0.5 rounded-xl border bg-background px-3 py-2 text-left text-sm hover:bg-accent has-checked:bg-accent has-focus-visible:ring-3 has-focus-visible:ring-ring/50',
              )}
              data-testid="pair-opt"
            >
              <input type="radio" name="pair" value={k} checked={k === i} onChange={() => setI(k)} className="sr-only" />
              <b className="font-semibold tabular-nums">
                {x[0].toUpperCase()} · {x[1].toUpperCase()}
              </b>
              <span className="text-xs">{ja ? x[3] : x[2]}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="mt-5 flex flex-wrap gap-7">
        {[pr[0], pr[1]].map((id, k) => (
          <figure key={k} className="grid w-[500px] max-w-full gap-2">
            <figcaption className="text-sm font-semibold text-muted-foreground">
              {k === 0 ? J(lang, 'Nghệ sĩ', 'アーティスト') : J(lang, 'Fan', 'ファン')} · {id.toUpperCase()}
            </figcaption>
            <iframe
              key={id + q}
              title={k === 0 ? J(lang, 'Máy nghệ sĩ', 'アーティストの端末') : J(lang, 'Máy fan', 'ファンの端末')}
              src={`/embed/${id}${q}`}
              className="aspect-[500/960] w-full max-h-[960px] border-0 bg-transparent"
              data-testid="pair-frame"
            />
          </figure>
        ))}
      </div>
    </section>
  )
}

export function DocPage(p: P & { kind: string | boolean | null }) {
  if (p.kind === 'log') return <ChangelogDoc {...p} />
  if (p.kind === 'map') return <FlowMapDoc {...p} />
  if (p.kind === 'pair') return <PairDoc {...p} />
  return <DecisionsDoc {...p} />
}
