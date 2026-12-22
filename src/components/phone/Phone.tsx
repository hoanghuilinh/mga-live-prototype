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
import { ViewerScreen } from '@/components/phone/screens/ViewerScreen'
import { SummaryScreen } from '@/components/phone/screens/SummaryScreen'
import { FanWatchScreen } from '@/components/phone/screens/FanWatchScreen'
import { FanStageScreen } from '@/components/phone/screens/FanStageScreen'
import { PipScreen } from '@/components/phone/screens/PipScreen'
import { Overlays } from '@/components/phone/overlays/Overlays'
import { KeyboardHost } from '@/components/phone/live/KeyboardHost'
import { createSim } from '@/lib/sim/store'
import { LAND_INSET } from '@/components/phone/live/geometry'
import { PhoneEnv, SimContext } from '@/lib/sim/context'
import type { CaseSetup } from '@/lib/sim/store'
import type { Opt } from '@/lib/sim/types'
import type { Device, Lang, Orientation } from '@/lib/url-state'

const SHEETS = ['cmenu', 'tileMenu', 'coverSheet', 'coverLib', 'thumbSheet', 'thumbLib', 'mediaPick', 'mediaPrev', 'shareMenu', 'coverMenu', 'parts', 'fanInvite', 'share', 'osShare']
const LAND_SCREENS = ['live', 'viewer', 'fanWatch', 'fanStage']

/** Màn ngang: nội dung nằm trong vùng chừa cạnh có camera (.phone.land .vp của v2.29). */
function Viewport({ land, dev, children }: { land: boolean; dev: Device; children: React.ReactNode }) {
  if (!land) return <>{children}</>
  return (
    <>
      <div aria-hidden className="absolute inset-0 bg-black" />
      <div className="absolute inset-y-0 right-0" style={{ left: LAND_INSET[dev] }} data-testid="vp">
        {children}
      </div>
    </>
  )
}

type Props = {
  id: string
  def: CaseSetup
  p2: boolean
  dev: Device
  or: Orientation
  lang: Lang
  /** Phương án trên trang so sánh (?opt=), chỉ dùng trong /embed. */
  opt?: Opt
  /** Báo màn và lớp đang mở ('live:shareMenu'), máy có đang xoay ngang không: để ghim bình luận đúng bước (v3.20). */
  onScene?: (scene: string, land: boolean) => void
}

export function Phone({ id, def, p2, dev, or, lang, opt = null, onScene }: Props) {
  const [store] = useState(() => createSim(p2, def, lang, opt))
  useEffect(() => {
    store.getState().start()
    return () => store.getState().dispose()
  }, [store])
  const screen = useStore(store, (s) => s.screen)
  const net = useStore(store, (s) => s.net)
  // Thanh home trắng trên nền tối của màn live; tối khi bàn phím hoặc sheet sáng che đáy màn.
  const lightHome = useStore(
    store,
    (s) =>
      (s.screen === 'live' || s.screen === 'viewer' || s.screen === 'fanStage' || s.screen === 'pip' || (s.screen === 'fanWatch' && s.hosts.length > 0)) &&
      !s.kb &&
      !SHEETS.includes(s.overlay ?? ''),
  )
  // Chỉ màn live, màn xem mới xoay ngang; màn khác (danh sách, tổng kết) vẫn dọc (isLand của v2.29).
  // Đang chia sẻ ảnh/video thì luôn dọc (landable của v2.29).
  const sharing = useStore(store, (s) => !!s.share)
  // P20 (link buổi đã kết thúc) luôn dọc như v2.29: không có hình để xem, bố cục ngang cắt mất thẻ buổi tiếp theo (v3.03).
  const endedLink = useStore(store, (s) => s.linkEnded && !s.hosts.length)
  const land = or === 'land' && LAND_SCREENS.includes(screen) && !sharing && !endedLink
  const scene = useStore(store, (s) => `${s.screen}:${s.overlay ?? ''}`)
  useEffect(() => onScene?.(scene, land), [onScene, scene, land])

  return (
    <SimContext.Provider value={store}>
      <PhoneEnv.Provider value={{ lang, dev, land }}>
        <DeviceFrame dev={dev} or={land ? 'land' : 'port'} lang={lang} net={net} darkStatus={screen === 'prep' || screen === 'live' || screen === 'viewer' || screen === 'fanWatch' || screen === 'fanStage' || screen === 'pip'}
          lightHome={lightHome}>
          <Viewport land={land} dev={dev}>
            {screen === 'list' ? (
              <ListScreen />
            ) : screen === 'prep' ? (
              <PrepScreen />
            ) : screen === 'live' ? (
              <LiveScreen />
            ) : screen === 'viewer' ? (
              <ViewerScreen />
            ) : screen === 'fanWatch' ? (
              <FanWatchScreen />
            ) : screen === 'pip' ? (
              <PipScreen />
            ) : screen === 'fanStage' ? (
              <FanStageScreen />
            ) : screen === 'summary' ? (
              <SummaryScreen />
            ) : (
              <PlaceholderScreen id={`${id} · ${screen}`} lang={lang} />
            )}
            <KeyboardHost />
            <Overlays />
            <ToastHost />
          </Viewport>
        </DeviceFrame>
      </PhoneEnv.Provider>
    </SimContext.Provider>
  )
}
