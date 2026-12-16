'use client'
// Màn tổng kết sau khi kết thúc phát (scrSummary của v2.29, phase 2, P15). Màn sáng.
import { Check, Clock, Eye, MessageCircle, Users } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { tr, type AppKey } from '@/i18n/app'
import { prepActions } from '@/lib/sim/actions'
import { usePhoneEnv, useSim, useSimApi } from '@/lib/sim/context'
import { fmt, num } from '@/lib/format'

export function SummaryScreen() {
  const { lang } = usePhoneEnv()
  const t = (k: AppKey, ...v: (string | number)[]) => tr(lang, k, ...v)
  const a = prepActions(useSimApi())
  const dur = useSim((x) => fmt((x.endAt ?? x.now) - x.liveStart))
  const peak = useSim((x) => x.peak)
  const cnt = useSim((x) => x.cnt)
  const guests = useSim((x) => x.guestsTotal)
  return (
    <div className="absolute inset-0 bg-background text-foreground" data-testid="screen-summary">
      <div className="px-4 pt-[101px] text-center">
        <div className="mx-auto grid size-[76.42px] place-items-center rounded-full bg-primary text-primary-foreground">
          <Check style={{ width: 38.21, height: 38.21 }} />
        </div>
        <h2 className="mt-[16.38px] text-2xl font-medium">{t('ended')}</h2>
        <p className="text-sm text-muted-foreground">{t('thanks')}</p>
      </div>
      <Card className="mx-4 mt-[32.75px] gap-0 py-0" data-testid="summary-card">
        <Row icon={<Clock />} label={t('sDur')} value={dur} />
        <Row icon={<Eye />} label={t('sPeak')} value={num(peak)} />
        <Row icon={<MessageCircle />} label={t('sCom')} value={num(cnt)} />
        <Row icon={<Users />} label={t('sGuests')} value={t('people', guests)} />
      </Card>
      <div className="absolute inset-x-4" style={{ bottom: 35.48 }}>
        <Button size="lg" className="w-full" onClick={a.toList}>
          {t('toList')}
        </Button>
      </div>
    </div>
  )
}

function Row({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3.5 border border-transparent px-4 py-3.5" data-testid="summary-row">
      <span className="shrink-0 [&_svg]:size-4">{icon}</span>
      <h3 className="flex-1 text-base leading-[22px] font-medium">{label}</h3>
      <b className="text-lg font-medium tabular-nums">{value}</b>
    </div>
  )
}
