'use client'
// Overlay theo S.overlay (overlayHTML của v2.29). Thêm dần theo từng đợt; tên chưa port thì không vẽ gì.
import { LoaderCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { tr } from '@/i18n/app'
import { prepActions } from '@/lib/sim/actions'
import { usePhoneEnv, useSim } from '@/lib/sim/context'
import { Lines } from '../parts/Lines'
import { AlertBox } from './AlertBox'
import { Sheet } from './Sheet'

export function Overlays() {
  const { lang } = usePhoneEnv()
  const s = useSim((x) => x)
  const a = prepActions(s)
  const t = (k: Parameters<typeof tr>[1], ...v: (string | number)[]) => tr(lang, k, ...v)

  /** Sheet chọn nguồn (pick của v2.29): tiêu đề 17, gợi ý 14, nút chính và キャンセル. */
  const pick = (title: string, hint: string, acts: React.ReactNode) => (
    <Sheet label={title} onClose={a.close} testId="pick-sheet">
      <header className="flex flex-col gap-1.5 px-4 py-4 text-center">
        <h2 className="text-[17px] leading-[22px] font-semibold">{title}</h2>
        <p className="text-sm leading-5 text-muted-foreground">
          <Lines text={hint} />
        </p>
      </header>
      <footer className="grid gap-2 px-4 py-4">
        {acts}
        <Button variant="outline" className="w-full" onClick={a.close}>
          {t('cancel')}
        </Button>
      </footer>
    </Sheet>
  )

  switch (s.overlay) {
    case 'coverSheet':
      return pick(
        t('pickTitle'),
        t('pickHint'),
        <Button className="w-full" onClick={a.pickRoll}>
          {t('pickRoll')}
        </Button>,
      )
    case 'thumbSheet':
      return pick(
        t('thumbPickT'),
        t('thumbHint'),
        <>
          <Button className="w-full" onClick={a.thumbRoll}>
            {t('thumbRoll')}
          </Button>
          {s.thumbMine && (
            <Button variant="secondary" className="w-full" onClick={a.thumbReset}>
              {t('thumbReset')}
            </Button>
          )}
        </>,
      )
    case 'loading':
      return (
        <div className="absolute inset-0 z-40 grid place-items-center bg-black/30 backdrop-blur-sm text-white" role="status" aria-label="Loading" data-testid="loading">
          <LoaderCircle className="motion-safe:animate-spin" style={{ width: 49.13, height: 49.13 }} />
        </div>
      )
    case 'removeCover':
      return (
        <AlertBox
          message={t('removeCoverQ')}
          buttons={[
            { label: t('cancel'), onClick: a.close, kind: 'outline' },
            { label: t('ok'), onClick: a.removeCoverOk, kind: 'destructive' },
          ]}
        />
      )
    case 'err001':
      return (
        <AlertBox
          title={t('error')}
          message={t('err001')}
          buttons={[
            { label: t('close'), onClick: a.close, kind: 'outline' },
            { label: t('retry'), onClick: a.retry },
          ]}
        />
      )
    case 'err006':
      return <AlertBox message={t('err006')} buttons={[{ label: t('ok'), onClick: a.close }]} />
    default:
      return null
  }
}
