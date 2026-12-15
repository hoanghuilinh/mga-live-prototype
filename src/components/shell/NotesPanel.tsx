import { Hand } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { type CaseContent, groupOf, memberNames } from '@/cases/registry'
import { refText, ui, type UiLang } from '@/i18n/ui'
import type { Phase } from '@/lib/url-state'

const TAG = { s: ['tagS', 'outline'], p: ['tagP', 'secondary'], n: ['tagN', 'default'] } as const

/** Phần mô tả bên phải điện thoại (notesHTML của v2.29). */
export function NotesPanel({ c, phase, lang }: { c: CaseContent; phase: Phase; lang: UiLang }) {
  const ja = lang === 'ja'
  const t = (x: { vi: string; ja: string }) => memberNames(ja ? x.ja : x.vi, ja)
  const group = groupOf(c.id, phase)
  const sum = c.summary ? (ja ? c.summary.ja : (c.summary.vi ?? c.summary.en)) : null
  const notes = c.notes.filter((n) => !(phase === 2 && /^Phase 1/.test(n.vi)))

  return (
    <section data-testid="notes" className="max-w-[560px] min-w-0 flex-[1_1_320px]">
      <p className="mb-1 text-sm text-muted-foreground">
        {ui(lang, phase === 2 ? 'ph2' : 'ph1')}
        {group && ` / ${ja ? group.name.ja : group.name.vi}`} / {c.id.toUpperCase()}
      </p>
      <h2 className="mb-3 text-2xl font-semibold tracking-tight">{t(c.title)}</h2>

      {sum && c.summary && (
        <Card className="mb-4 py-4">
          <CardContent className="px-4">
            <dl className="grid grid-cols-[max-content_1fr] gap-x-4 gap-y-1.5 text-sm">
              {sum.map((x, i) => (
                <div key={i} className="contents">
                  <dt className="font-medium text-muted-foreground">{ui(lang, `sumL${i}` as 'sumL0')}</dt>
                  <dd>{memberNames(x, ja)}</dd>
                </div>
              ))}
              <dt className="font-medium text-muted-foreground">{ui(lang, 'sumL3')}</dt>
              <dd>{refText(c.summary.sp, lang)}</dd>
            </dl>
          </CardContent>
        </Card>
      )}

      {c.timeline.length > 0 && (
        <div className="mb-4 grid gap-1.5 text-sm">
          <b>{ui(lang, 'flow')}</b>
          {c.timeline.map((x, i) => (
            <span key={i} className="flex gap-2.5">
              <span className="min-w-14 font-semibold text-primary tabular-nums">{ui(lang, 'sec', x.at)}</span>
              <span>{t(x)}</span>
            </span>
          ))}
        </div>
      )}

      {c.try && (
        <Alert className="mb-4" role="note">
          <Hand />
          <AlertTitle>{ui(lang, 'tryL')}</AlertTitle>
          <AlertDescription>{t(c.try)}</AlertDescription>
        </Alert>
      )}

      <ul className="grid gap-3">
        {notes.map((n, i) => {
          const tag = TAG[n.kind as keyof typeof TAG] ?? TAG.p
          return (
            <li key={i} className="grid grid-cols-[96px_1fr] gap-2.5 text-sm leading-relaxed">
              <Badge variant={tag[1]} className="self-start">
                {ui(lang, tag[0])}
              </Badge>
              <span>
                {t(n)}
                {n.ref && <span className="text-xs whitespace-nowrap text-muted-foreground"> {refText(n.ref, lang)}</span>}
              </span>
            </li>
          )
        })}
      </ul>

      <p className="mt-5 text-sm text-muted-foreground" dangerouslySetInnerHTML={{ __html: ui(lang, 'foot') }} />
    </section>
  )
}
