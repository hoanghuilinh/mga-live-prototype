'use client'
// Trang so sánh phương án (skill mga-compare-options): chọn case, đổi ngôn ngữ, chạy lại; mỗi cột là một máy thật.
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { ArrowLeft, Check, ExternalLink, Languages, RotateCcw, X } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button, buttonVariants } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { COMPARE, type CompareOption } from '@/data/compare'
import { caseHref, DEFAULT_VIEW, type Lang } from '@/lib/url-state'

const UI = {
  back: { ja: 'プロトタイプ', vi: 'Prototype' },
  journey: { ja: '全体フロー', vi: 'Toàn cảnh luồng' },
  compare: { ja: '案の比較', vi: 'So sánh phương án' },
  reset: { ja: 'やり直す', vi: 'Chạy lại' },
  how: { ja: '動き', vi: 'Cách làm' },
  pros: { ja: '良い点', vi: 'Ưu' },
  cons: { ja: '気になる点', vi: 'Nhược' },
  research: { ja: '主要アプリの事例', vi: 'Các app lớn làm thế nào' },
  source: { ja: '出典', vi: 'Nguồn' },
  open: { ja: '別タブで開く', vi: 'Mở tab riêng' },
}

export function ComparePage({ topic }: { topic: string }) {
  const t = COMPARE[topic]
  const sp = useSearchParams()
  const [lang, setLang] = useState<Lang>(sp.get('lang') === 'en' ? 'en' : 'ja')
  const [caseId, setCaseId] = useState(t.cases.some((c) => c.id === sp.get('case')) ? sp.get('case')! : t.cases[0].id)
  const [run, setRun] = useState(0)
  const L = lang === 'ja' ? 'ja' : 'vi'

  // Link giữ trạng thái (?case=a6&lang=en) để gửi lại đúng màn.
  useEffect(() => {
    document.documentElement.lang = L
    const q = new URLSearchParams()
    if (caseId !== t.cases[0].id) q.set('case', caseId)
    if (lang === 'en') q.set('lang', 'en')
    const s = q.toString()
    history.replaceState(null, '', location.pathname + (s ? `?${s}` : ''))
  }, [caseId, lang, L, t.cases])

  const cur = t.cases.find((c) => c.id === caseId)!
  const idOf = (o: CompareOption) => o.wires ?? o.layout ?? o.opt ?? 'cur'
  const src = ({ opt, layout, wires }: CompareOption) =>
    t.journey
      ? `/journey?${new URLSearchParams({ embed: '1', z: '0.6', open: caseId, ...(lang === 'en' && { lang: 'en' }), ...(layout && { layout }), ...(wires && { wires }) })}`
      : `/embed/${caseId}?${new URLSearchParams({ ...(lang === 'en' && { lang: 'en' }), ...(opt && { opt }) })}`

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <header className="sticky top-0 z-10 flex flex-wrap items-center gap-3 border-b bg-background/90 px-4 py-3 backdrop-blur-sm lg:px-8">
        <Link href={t.journey ? `/journey${lang === 'en' ? '?lang=en' : ''}` : caseHref(caseId, { ...DEFAULT_VIEW, lang })} className={buttonVariants({ variant: 'ghost', size: 'sm' })}>
          <ArrowLeft data-icon="inline-start" />
          {(t.journey ? UI.journey : UI.back)[L]}
        </Link>
        <div className="min-w-0 flex-1">
          <p className="text-xs text-muted-foreground">{UI.compare[L]}</p>
          <h1 className="truncate text-base font-semibold" data-testid="cmp-title">
            {t.title[L]}
          </h1>
        </div>
        <ToggleGroup variant="outline" size="sm" spacing={0} aria-label="Case" value={[caseId]} onValueChange={(v: string[]) => v[0] && setCaseId(v[0])}>
          {t.cases.map((c) => (
            <ToggleGroupItem key={c.id} value={c.id} data-testid={`cmp-case-${c.id}`}>
              {c.label[L]}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <Button variant="outline" size="sm" onClick={() => setRun((n) => n + 1)} data-testid="cmp-reset">
          <RotateCcw data-icon="inline-start" />
          {UI.reset[L]}
        </Button>
        <ToggleGroup variant="outline" size="sm" spacing={0} aria-label="Language" value={[lang]} onValueChange={(v: string[]) => v[0] && setLang(v[0] as Lang)}>
          <ToggleGroupItem value="ja">
            <Languages data-icon="inline-start" />
            日本語
          </ToggleGroupItem>
          <ToggleGroupItem value="en">English</ToggleGroupItem>
        </ToggleGroup>
      </header>

      <main className="mx-auto max-w-[1600px] px-4 py-6 lg:px-8">
        <p className="text-sm text-muted-foreground">
          {t.question[L]} <span className="text-foreground">{cur.hint[L]}</span>
        </p>

        <div className={`mt-5 grid gap-5 ${t.journey ? '' : t.options.length > 2 ? 'lg:grid-cols-3' : 'max-w-5xl lg:grid-cols-2'}`}>
          {t.options.map((o) => (
            <Card key={idOf(o)} data-testid={`cmp-opt-${idOf(o)}`}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  {o.name[L]}
                  <Badge variant={o.pick ? 'default' : o.opt ? 'secondary' : 'outline'}>{o.tag[L]}</Badge>
                  <a
                    href={src(o)}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={UI.open[L]}
                    className={buttonVariants({ variant: 'ghost', size: 'icon-sm', className: 'ml-auto' })}
                  >
                    <ExternalLink />
                  </a>
                </CardTitle>
              </CardHeader>
              <CardContent className={t.journey ? 'grid gap-4 md:grid-cols-3' : 'flex flex-col gap-4'}>
                <iframe
                  key={`${caseId}-${lang}-${run}`}
                  src={src(o)}
                  title={o.name[L]}
                  className={`h-[720px] w-full rounded-2xl bg-muted/40 ${t.journey ? 'md:col-span-3' : ''}`}
                  data-testid="cmp-frame"
                />
                <section>
                  <h2 className="text-sm font-medium">{UI.how[L]}</h2>
                  <p className="mt-1 text-sm text-muted-foreground">{o.how[L]}</p>
                </section>
                <section>
                  <h2 className="text-sm font-medium">{UI.pros[L]}</h2>
                  <ul className="mt-1 flex flex-col gap-1">
                    {o.pros.map((p, i) => (
                      <li key={i} className="flex gap-2 text-sm text-muted-foreground">
                        <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-primary" />
                        {p[L]}
                      </li>
                    ))}
                  </ul>
                </section>
                <section>
                  <h2 className="text-sm font-medium">{UI.cons[L]}</h2>
                  <ul className="mt-1 flex flex-col gap-1">
                    {o.cons.map((p, i) => (
                      <li key={i} className="flex gap-2 text-sm text-muted-foreground">
                        <X aria-hidden className="mt-0.5 size-4 shrink-0 text-destructive" />
                        {p[L]}
                      </li>
                    ))}
                  </ul>
                </section>
              </CardContent>
            </Card>
          ))}
        </div>

        <section className="mt-8 max-w-3xl">
          <h2 className="text-base font-semibold">{UI.research[L]}</h2>
          <ul className="mt-2 flex flex-col gap-2">
            {t.research.map((r, i) => (
              <li key={i} className="text-sm text-muted-foreground">
                {r.text[L]}{' '}
                {r.url && (
                  <a href={r.url} target="_blank" rel="noreferrer" className="text-foreground underline underline-offset-4">
                    {UI.source[L]}
                  </a>
                )}
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  )
}
