'use client'
// Điện thoại mô phỏng: mỗi lần mở case (hoặc bấm やり直す) tạo store mới, huỷ hẹn giờ cũ.
import { useEffect, useState } from 'react'
import { useStore } from 'zustand'
import { DeviceFrame } from '@/components/device/DeviceFrame'
import { PlaceholderScreen } from '@/components/phone/PlaceholderScreen'
import { ToastHost } from '@/components/phone/feedback/Toast'
import { ListScreen } from '@/components/phone/screens/ListScreen'
import { PrepScreen } from '@/components/phone/screens/PrepScreen'
import { LiveScreen } from '@/components/phone/screens/LiveScreen'
import { SummaryScreen } from '@/components/phone/screens/SummaryScreen'
import { Overlays } from '@/components/phone/overlays/Overlays'
import { KeyboardHost } from '@/components/phone/live/KeyboardHost'
import { createSim } from '@/lib/sim/store'
import { PhoneEnv, SimContext } from '@/lib/sim/context'
import type { CaseSetup } from '@/lib/sim/store'
import type { Device, Lang, Orientation } from '@/lib/url-state'

type Props = { id: string; def: CaseSetup; p2: boolean; dev: Device; or: Orientation; lang: Lang }

export function Phone({ id, def, p2, dev, or, lang }: Props) {
  const [store] = useState(() => createSim(p2, def))
  useEffect(() => {
    store.getState().start()
    return () => store.getState().dispose()
  }, [store])
  const screen = useStore(store, (s) => s.screen)
  const net = useStore(store, (s) => s.net)
  const land = or === 'land'

  return (
    <SimContext.Provider value={store}>
      <PhoneEnv.Provider value={{ lang, dev, land }}>
        <DeviceFrame dev={dev} or={or} lang={lang} net={net} darkStatus={screen === 'prep' || screen === 'live'}>
          {screen === 'list' ? <ListScreen /> : screen === 'prep' ? <PrepScreen /> : screen === 'live' ? <LiveScreen /> : screen === 'summary' ? <SummaryScreen /> : <PlaceholderScreen id={`${id} · ${screen}`} lang={lang} />}
          <KeyboardHost />
          <Overlays />
          <ToastHost />
        </DeviceFrame>
      </PhoneEnv.Provider>
    </SimContext.Provider>
  )
}
