'use client'
// P25: fan ra màn hình chính, buổi live thu vào cửa sổ nhỏ (Picture in Picture). Hình nền và icon app là minh hoạ.
import { Maximize2, X } from 'lucide-react'
import { tr } from '@/i18n/app'
import { fanActions } from '@/lib/sim/fan'
import { usePhoneEnv, useSim, useSimApi } from '@/lib/sim/context'
import { GlassButton } from '../parts/GlassButton'
import { Tile } from '../live/Tile'
import { place } from '../live/geometry'

/** Bán kính góc màn máy (iPhone 54, Pixel 8 84 × 0,3639), dùng cho dock đồng tâm. */
const SCR_R = { ios: 54, android: 84 * 0.363889 }
const PIP = 229.25

export function PipScreen() {
  const { lang, dev } = usePhoneEnv()
  const f = fanActions(useSimApi(), lang)
  const hosts = useSim((x) => x.hosts)
  const gone = useSim((x) => x.pipGone)
  const r = SCR_R[dev]
  const tiles = place(hosts, { x: 0, y: 0, w: 168, h: 168 }, true, 2)
  return (
    <div className="dark absolute inset-0 overflow-hidden bg-[linear-gradient(165deg,color-mix(in_oklab,var(--chart-5)_60%,black),color-mix(in_oklab,var(--chart-1)_30%,black))]" data-testid="pip-home">
      <div aria-hidden className="absolute top-[111.83px] right-[30.02px] left-[30.02px] grid grid-cols-4 gap-x-[27.29px] gap-y-[30.02px]">
        {Array.from({ length: 20 }, (_, i) => (
          <i key={i} className="block aspect-square rounded-xl bg-white/20" />
        ))}
      </div>
      <div
        aria-hidden
        className="absolute right-[13.65px] bottom-[21.83px] left-[13.65px] grid grid-cols-4 gap-[27.29px] bg-white/16 p-[16.38px]"
        style={{ borderRadius: r - 13.646 }}
      >
        {Array.from({ length: 4 }, (_, i) => (
          <i key={i} className="block aspect-square bg-white/22" style={{ borderRadius: r - 30.021 }} />
        ))}
      </div>
      {!gone && (
        <div
          role="group"
          aria-label="RingoJam LIVE"
          className="absolute right-4 bottom-[150.1px] z-10 overflow-hidden rounded-[28px] bg-black shadow-[0_16.38px_40.94px_-10.92px_rgb(0_0_0/0.7)]"
          style={{ width: PIP, height: PIP }}
          data-testid="pip"
        >
          <button type="button" className="absolute inset-0" aria-label={tr(lang, 'pipBack')} onClick={f.pipOpen} data-hit="area" data-testid="pip-open-v">
            <span className="pointer-events-none">
              {tiles.map((x) => (
                <Tile key={x.h.id} {...x} still />
              ))}
            </span>
          </button>
          <div className="pointer-events-none absolute inset-x-1.5 top-1.5 flex justify-between">
            <GlassButton className="pointer-events-auto" aria-label={tr(lang, 'closeL')} onClick={f.pipClose} data-testid="pip-close">
              <X />
            </GlassButton>
            <GlassButton className="pointer-events-auto" aria-label={tr(lang, 'pipBack')} onClick={f.pipOpen} data-testid="pip-open">
              <Maximize2 />
            </GlassButton>
          </div>
        </div>
      )}
    </div>
  )
}
