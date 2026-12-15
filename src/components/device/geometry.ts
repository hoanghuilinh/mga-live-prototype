// Số đo khung máy thật (đơn vị của ảnh khung; nhân s ra px CSS, 1 px = 1 pt).
// iPhone 16 Black (Apple Product Bezels): 453 × 912 pt, màn 393 × 852 tại (30, 30), bo 54.
// Pixel 8 (Android Studio device art, Apache 2.0): ảnh 1187 × 2513 px, s = 0.363889 để màn rộng đúng 393.
// Đối chiếu v2.29: <style id="device-frames">, đo lại bằng Playwright (tests/device-frame.spec.ts).
import type { Device, Orientation } from '@/lib/url-state'

export type Geometry = {
  s: number
  pad: number
  bezelW: number
  bezelH: number
  x: number
  y: number
  w: number
  h: number
  r: number
  image: string
}

const IOS_PORT: Geometry = { s: 1, pad: 2, bezelW: 453, bezelH: 912, x: 30, y: 30, w: 393, h: 852, r: 54, image: '/assets/device-iphone.webp' }
const IOS_LAND: Geometry = { ...IOS_PORT, bezelW: 912, bezelH: 453, w: 852, h: 393, image: '/assets/device-iphone-land.webp' }
const AND_PORT: Geometry = { s: 0.363889, pad: 5, bezelW: 1187, bezelH: 2513, x: 49, y: 55, w: 1080, h: 2400, r: 84, image: '/assets/device-android.webp' }
const AND_LAND: Geometry = { ...AND_PORT, bezelW: 2513, bezelH: 1187, x: 55, y: 58, w: 2400, h: 1080, image: '/assets/device-android-land.webp' }

export function geometry(dev: Device, or: Orientation): Geometry {
  if (dev === 'ios') return or === 'land' ? IOS_LAND : IOS_PORT
  return or === 'land' ? AND_LAND : AND_PORT
}

/** Thanh trạng thái hệ điều hành (chỉ khi dọc). */
export const STATUS_BAR = {
  // iOS: cao = 2 × 11.33 + 36.67 (đảo động), 3 cột 134.33 | 1fr | 134.33, chữ 17 semibold.
  ios: { height: 59.33, col: 134.33, font: 17, weight: 600, signal: 17.73, battery: 23.19 },
  // Android: cao = (2 × 33 + 65) × s, lề 56 × s, chữ 38 × s.
  android: { height: 47.67, padX: 20.38, font: 13.83, weight: 500, signal: 16.38, battery: 19.09 },
} as const

/** Thanh home. */
export const HOME_INDICATOR = {
  ios: { bottom: 8.19, width: 141.92, height: 5.46, opacity: 0.9 },
  android: { bottom: 6.82, width: 100.98, height: 4.09, opacity: 0.6 },
  landBottom: 5.46,
  landWidth: 204.69,
} as const
