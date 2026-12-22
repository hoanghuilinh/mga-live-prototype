import type { CSSProperties, ReactNode } from 'react'
import { BatteryFull, Signal, WifiOff } from 'lucide-react'
import type { Device, Orientation } from '@/lib/url-state'
import type { Net } from '@/lib/sim/types'
import { cn } from '@/lib/utils'
import { geometry, HOME_INDICATOR, STATUS_BAR } from './geometry'

type Props = {
  dev: Device
  or: Orientation
  /** Chữ thanh trạng thái màu sáng (màn nền tối). Chỉ thanh trạng thái theo tối; sheet, toast giữ sáng. */
  darkStatus?: boolean
  /** Thanh home màu sáng (nằm trên nền tối của màn live). */
  lightHome?: boolean
  lang: 'ja' | 'en'
  /** Mạng của máy mô phỏng: 'off' thì thanh trạng thái hiện WifiOff (E8). */
  net?: Net
  children: ReactNode
}

/** Khung máy thật, màn hình ở kích thước thật (1 pt = 1 px CSS). */
export function DeviceFrame({ dev, or, darkStatus, lightHome, lang, net = 'ok', children }: Props) {
  const g = geometry(dev, or)
  const px = (v: number) => v * g.s
  const land = or === 'land'

  return (
    <div
      data-testid="device"
      data-dev={dev}
      data-or={or}
      className="relative isolate inline-block"
      style={{ width: px(g.bezelW), height: px(g.bezelH) }}
    >
      {/* Viền đen ngay sau màn để mép màn không lộ nền trang. */}
      <div
        aria-hidden
        className="absolute -z-10 bg-black"
        style={{
          left: px(g.x - g.pad),
          top: px(g.y - g.pad),
          width: px(g.w + g.pad * 2),
          height: px(g.h + g.pad * 2),
          borderRadius: px(g.r + g.pad),
        }}
      />
      <div
        data-testid="phone"
        lang={lang}
        className="phone absolute overflow-hidden bg-background text-foreground"
        style={{ left: px(g.x), top: px(g.y), width: px(g.w), height: px(g.h), borderRadius: px(g.r) }}
      >
        {children}
        {!land && <StatusBar dev={dev} net={net} dark={darkStatus} />}
        <HomeIndicator dev={dev} land={land} light={lightHome} />
      </div>
      {/* Ảnh khung nằm trên cùng, không nhận thao tác. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-10 bg-size-[100%_100%] bg-no-repeat"
        style={{ backgroundImage: `url(${g.image})`, filter: 'var(--device-shadow, drop-shadow(0 30px 46.4px rgb(0 0 0 / 0.3)))' }}
      />
    </div>
  )
}

function StatusBar({ dev, net, dark }: { dev: Device; net: Props['net']; dark?: boolean }) {
  // Mọi trạng thái khác ok (rớt tạm, mất hẳn, offline) hiện icon mất wifi như sbar() của v2.29.
  const NetIcon = net === 'ok' ? Signal : WifiOff
  if (dev === 'ios') {
    const sb = STATUS_BAR.ios
    return (
      <div
        aria-hidden
        data-testid="status-bar"
        className={cn('pointer-events-none absolute inset-x-0 top-0 z-[79] grid items-center text-foreground', dark && 'dark')}
        style={{ height: sb.height, gridTemplateColumns: `${sb.col}px 1fr ${sb.col}px`, fontSize: sb.font, fontWeight: sb.weight, letterSpacing: '-0.01em' }}
      >
        <span className="justify-self-center tabular-nums">21:02</span>
        <span className="col-start-3 flex items-center justify-self-center" style={{ gap: 6.82 }}>
          <NetIcon data-net={net} style={{ width: sb.signal, height: sb.signal }} />
          <BatteryFull style={{ width: sb.battery, height: sb.battery }} />
        </span>
      </div>
    )
  }
  const sb = STATUS_BAR.android
  return (
    <div
      aria-hidden
      data-testid="status-bar"
      className={cn('pointer-events-none absolute inset-x-0 top-0 z-[79] flex items-center justify-between text-foreground', dark && 'dark')}
      style={{ height: sb.height, paddingInline: sb.padX, fontSize: sb.font, fontWeight: sb.weight }}
    >
      <span className="tabular-nums">21:02</span>
      <span className="flex items-center" style={{ gap: 6.82 }}>
        <NetIcon data-net={net} style={{ width: sb.signal, height: sb.signal }} />
        <BatteryFull style={{ width: sb.battery, height: sb.battery }} />
      </span>
    </div>
  )
}

function HomeIndicator({ dev, land, light }: { dev: Device; land: boolean; light?: boolean }) {
  const h = HOME_INDICATOR[dev]
  const style: CSSProperties = {
    bottom: land ? HOME_INDICATOR.landBottom : h.bottom,
    width: land ? HOME_INDICATOR.landWidth : h.width,
    height: h.height,
    opacity: h.opacity,
    borderRadius: 4.09,
  }
  return (
    <div
      aria-hidden
      data-testid="home-indicator"
      data-light={light ? '' : undefined}
      className={cn('pointer-events-none absolute left-1/2 z-[79] -translate-x-1/2', light ? 'bg-white' : 'bg-foreground')}
      style={style}
    />
  )
}
