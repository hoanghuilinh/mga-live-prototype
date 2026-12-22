'use client'

import { useSearchParams } from 'next/navigation'
import { useLayoutEffect, useRef, useState } from 'react'
import { DeviceFrame } from '@/components/device/DeviceFrame'
import { PlaceholderScreen } from '@/components/phone/PlaceholderScreen'
import { Phone } from '@/components/phone/Phone'
import { PORTED } from '@/cases/defs'
import { getCase, resolveCase } from '@/cases/registry'
import { parseView } from '@/lib/url-state'
import { OPTS, type Opt } from '@/lib/sim/types'

/** Máy đứng một mình, thu nhỏ cho vừa khung (iframe), không phóng to quá 100%. */
export function EmbedPhone({ id }: { id: string }) {
  const sp = useSearchParams()
  const view = parseView(sp)
  const opt = (OPTS as readonly string[]).includes(sp.get('opt') ?? '') ? (sp.get('opt') as Opt) : null
  const r = resolveCase(id, view.phase)
  const or = getCase(r.id)?.landscape ? view.or : 'port'
  const wrap = useRef<HTMLDivElement>(null)
  const [zoom, setZoom] = useState(1)
  useLayoutEffect(() => {
    const fit = () => {
      const dev = wrap.current?.firstElementChild as HTMLElement | null
      if (!dev) return
      const z = Math.min(1, (window.innerWidth - 8) / dev.offsetWidth, (window.innerHeight - 8) / dev.offsetHeight)
      setZoom(Math.max(0.3, z))
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(document.documentElement)
    if (wrap.current) ro.observe(wrap.current)
    return () => ro.disconnect()
  }, [])
  return (
    <main className="grid h-dvh place-items-center overflow-hidden bg-transparent">
      {/* Nền trang trong suốt: khung chứa iframe (màn chi tiết, trang so sánh) quyết định nền, không lộ ô trắng quanh máy. Bỏ bóng đổ rộng vì iframe cắt ngang bóng thành vệt. */}
      <style>{`html,body{background:transparent!important}html{--device-shadow:none}`}</style>
      <div ref={wrap} style={{ zoom }} data-testid="phwrap">
        {PORTED[r.id] ? (
          <Phone id={r.id} def={PORTED[r.id]} p2={r.phase === 2} dev={view.dev} or={or} lang={view.lang} opt={opt} />
        ) : (
          <DeviceFrame dev={view.dev} or={or} lang={view.lang}>
            <PlaceholderScreen id={r.id} lang={view.lang} />
          </DeviceFrame>
        )}
      </div>
    </main>
  )
}
