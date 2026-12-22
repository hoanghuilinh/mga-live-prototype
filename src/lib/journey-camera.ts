// Camera của canvas Toàn cảnh luồng: chạy ngoài React (ghi thẳng transform vào DOM trong requestAnimationFrame),
// nên kéo, cuộn, phóng to không vẽ lại cây React.
// Vật lý chuyển gần nguyên từ OffloopHQ/ui-journey-review (MIT, src/viewer/runtime.js): lò xo giảm chấn tới hạn,
// quán tính kiểu UIScrollView, giới hạn co giãn (rubber band), bay theo đường cong van Wijk & Nuij, chụm hai ngón,
// cuộn chuột có Ctrl/⌘ (mỗi nấc khoảng 1,28 lần, có lò xo), trackpad (mượt theo delta), cử chỉ Safari.

export type Cam = { x: number; y: number; scale: number }
export type Bounds = { x: number; y: number; width: number; height: number }

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
export const MIN_SCALE = 0.05
export const MAX_SCALE = 4
const ZOOM_STEP = 1.25
const RUBBER_COEFF = 0.55
const DECEL = 0.997
const LN_DECEL = Math.log(DECEL)
const BOUND_OMEGA = 0.015
const ZOOM_OMEGA = 0.022
const PAN_OMEGA = 0.018
const FLING_MIN_SPEED = 0.08
const MAX_FLING_SPEED = 4.5
const FLY_RHO = 1.42

type Motion =
  | {
      mode: 'flyTo'
      pureZoom: boolean
      ux0: number
      uy0: number
      w0: number
      S: number
      zoomDir: number
      dx: number
      dy: number
      d1: number
      rho2: number
      r0: number
      coshr0: number
      sinhr0: number
      vpW: number
      vpH: number
      targetX: number
      targetY: number
      targetScale: number
      start: number
      duration: number
    }
  | { mode: 'inertia'; vx: number; vy: number; last: number; traveled?: number }
  | { mode: 'spring'; lockAnchor: true; targetLogScale: number; vLogScale: number; anchorSX: number; anchorSY: number; anchorWX: number; anchorWY: number; omega: number; last: number }
  | { mode: 'spring'; lockAnchor: false; targetX: number; targetY: number; vx: number; vy: number; omega: number; last: number }

function rubberBand(overflow: number, dim: number) {
  const d = Math.max(dim, 0.001)
  return (overflow * d * RUBBER_COEFF) / (d + RUBBER_COEFF * overflow)
}
function unrubberBand(offset: number, dim: number) {
  const d = Math.max(dim, 0.001)
  const c = Math.min(offset, d * 0.94)
  return (c * d) / (RUBBER_COEFF * (d - c))
}
const applyRubber = (raw: number, min: number, max: number, dim: number) => (raw < min ? min - rubberBand(min - raw, dim) : raw > max ? max + rubberBand(raw - max, dim) : raw)
const invertRubber = (pos: number, min: number, max: number, dim: number) => (pos < min ? min - unrubberBand(min - pos, dim) : pos > max ? max + unrubberBand(pos - max, dim) : pos)
/** Lò xo giảm chấn tới hạn, nghiệm giải tích: x'' + 2wx' + w²(x − đích) = 0. */
function stepSpring(x: number, v: number, target: number, omega: number, dt: number): [number, number] {
  const dx = x - target
  const e = Math.exp(-omega * dt)
  const a = v + omega * dx
  return [target + (dx + a * dt) * e, (v - a * omega * dt) * e]
}

type Opts = {
  /** Chiều rộng, cao của nội dung canvas (đơn vị canvas). */
  view: () => { width: number; height: number }
  /** Gọi sau mỗi lần ghi transform (vẽ minimap, ghi % zoom). */
  onCommit?: (cam: Cam) => void
  /** Phần tử bấm được nhưng vẫn cho kéo canvas khi kéo (ảnh màn hình). */
  panOk?: string
  /** Bỏ qua cử chỉ khi trả về true (màn chi tiết đang mở). */
  blocked?: () => boolean
}

export class JourneyCamera {
  cam: Cam = { x: 0, y: 0, scale: 1 }
  fitting = false
  private vpW = 0
  private vpH = 0
  private vpLeft = 0
  private vpTop = 0
  private motion: Motion | null = null
  private raf = 0
  private wheelSettleTimer = 0
  private restTimer = 0
  private pointers = new Map<number, { x: number; y: number; type: string }>()
  private drag: null | { id: number; pointerType: string; buttonMask: number; active: boolean; startX: number; startY: number; lastX: number; lastY: number; rawX: number; rawY: number } = null
  private pinch: null | { startDist: number; startScale: number; anchorWX: number; anchorWY: number } = null
  private samples: { x: number; y: number; t: number }[] = []
  private suppressPanClick = false
  private spaceHeld = false
  private gesture: null | { scale: number } = null
  private ac = new AbortController()
  private reduced: MediaQueryList

  constructor(
    private viewport: HTMLElement,
    private canvas: HTMLElement,
    private opts: Opts,
  ) {
    this.reduced = matchMedia('(prefers-reduced-motion: reduce)')
    this.sync()
    const signal = this.ac.signal
    const ro = new ResizeObserver(() => {
      this.sync()
      if (this.fitting) this.fit(false)
      else if (!this.motion && this.pointers.size === 0) this.commit(true)
    })
    ro.observe(viewport)
    signal.addEventListener('abort', () => ro.disconnect())
    viewport.addEventListener('pointerdown', (e) => this.onDown(e), { signal })
    viewport.addEventListener('pointermove', (e) => this.onMove(e), { signal })
    window.addEventListener('pointerup', (e) => this.onUp(e), { capture: true, signal })
    window.addEventListener('pointercancel', (e) => this.onUp(e), { capture: true, signal })
    viewport.addEventListener('lostpointercapture', (e) => this.onUp(e), { signal })
    viewport.addEventListener(
      'click',
      (e) => {
        if (!this.suppressPanClick || e.detail === 0) return
        this.suppressPanClick = false
        e.preventDefault()
        e.stopPropagation()
      },
      { capture: true, signal },
    )
    viewport.addEventListener('dblclick', (e) => this.onDblClick(e), { signal })
    viewport.addEventListener('wheel', (e) => this.onWheel(e), { passive: false, signal })
    for (const type of ['gesturestart', 'gesturechange', 'gestureend'] as const) {
      viewport.addEventListener(
        type,
        (ev) => {
          const e = ev as Event & { scale: number; clientX: number; clientY: number }
          e.preventDefault()
          if (type === 'gestureend') this.gesture = null
          else if (type === 'gesturestart') this.gesture = { scale: 1 }
          else if (this.gesture) {
            this.zoomTarget(e.scale / this.gesture.scale, e.clientX, e.clientY)
            this.gesture.scale = e.scale
          }
        },
        { passive: false, signal },
      )
    }
    window.addEventListener('blur', () => this.cancelGesture(), { signal })
  }

  destroy() {
    this.ac.abort()
    this.stopMotion()
    clearTimeout(this.restTimer)
    if (this.raf) cancelAnimationFrame(this.raf)
  }

  get viewportSize() {
    return { width: this.vpW, height: this.vpH }
  }

  sync() {
    const r = this.viewport.getBoundingClientRect()
    this.vpW = this.viewport.clientWidth || r.width
    this.vpH = this.viewport.clientHeight || r.height
    this.vpLeft = r.left
    this.vpTop = r.top
  }

  // --- Ghi transform ---------------------------------------------------------------------------------
  /**
   * Lớp vẽ riêng (will-change) chỉ bật trong lúc di chuyển để mượt. Để bật mãi thì khi phóng to, trình duyệt có thể
   * kéo giãn lớp đã vẽ ở cỡ cũ: chữ và ảnh trong sơ đồ đều nhoè (Linh, v3.17). Đứng yên thì tắt để vẽ lại đúng cỡ.
   */
  private moving() {
    this.canvas.style.willChange = 'transform'
    clearTimeout(this.restTimer)
    this.restTimer = window.setTimeout(() => {
      if (this.motion || this.pointers.size > 0) this.moving()
      else this.canvas.style.willChange = 'auto'
    }, 150)
  }
  commit(snap = false) {
    let { x, y } = this.cam
    if (snap) {
      const dpr = window.devicePixelRatio || 1
      x = Math.round(x * dpr) / dpr
      y = Math.round(y * dpr) / dpr
    }
    this.canvas.style.transform = `matrix(${this.cam.scale},0,0,${this.cam.scale},${x},${y})`
    this.moving()
    this.opts.onCommit?.(this.cam)
  }

  private bounds(scale = this.cam.scale) {
    const v = this.opts.view()
    const cw = v.width * scale
    const ch = v.height * scale
    const keepX = Math.min(cw * 0.5, Math.max(80, this.vpW * 0.25))
    const keepY = Math.min(ch * 0.5, Math.max(80, this.vpH * 0.25))
    return { minX: keepX - cw, maxX: this.vpW - keepX, minY: keepY - ch, maxY: this.vpH - keepY }
  }

  // --- Vòng lặp chuyển động --------------------------------------------------------------------------
  stopMotion() {
    this.motion = null
    clearTimeout(this.wheelSettleTimer)
    this.wheelSettleTimer = 0
  }
  private schedule() {
    if (this.raf) return
    this.raf = requestAnimationFrame((now) => {
      this.raf = 0
      if (!this.motion) return
      this.step(now)
      this.commit(!this.motion)
      if (this.motion) this.schedule()
    })
  }
  private step(now: number) {
    const m = this.motion
    if (!m) return
    const cam = this.cam
    if (m.mode === 'flyTo') {
      const p = m.duration <= 0 ? 1 : Math.min(1, Math.max(0, now - m.start) / m.duration)
      const t = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2
      if (p >= 1) {
        cam.x = m.targetX
        cam.y = m.targetY
        cam.scale = m.targetScale
        this.motion = null
        return
      }
      let cx: number, cy: number, w: number
      if (m.pureZoom) {
        cx = m.ux0
        cy = m.uy0
        w = m.w0 * Math.exp(m.zoomDir * FLY_RHO * m.S * t)
      } else {
        const s = t * m.S
        const rs = FLY_RHO * s + m.r0
        const u = (m.w0 / (m.rho2 * m.d1)) * (m.coshr0 * Math.tanh(rs) - m.sinhr0)
        w = (m.w0 * m.coshr0) / Math.cosh(rs)
        cx = m.ux0 + u * m.dx
        cy = m.uy0 + u * m.dy
      }
      cam.scale = clamp(m.vpW / w, MIN_SCALE, MAX_SCALE)
      cam.x = m.vpW / 2 - cx * cam.scale
      cam.y = m.vpH / 2 - cy * cam.scale
      return
    }
    const dt = clamp(now - m.last, 1, 32)
    m.last = now
    if (m.mode === 'inertia') {
      const b = this.bounds()
      const outX = cam.x < b.minX || cam.x > b.maxX
      const outY = cam.y < b.minY || cam.y > b.maxY
      const decay = Math.pow(DECEL, dt)
      const factor = (decay - 1) / LN_DECEL
      const px = cam.x
      const py = cam.y
      if (outX) [cam.x, m.vx] = stepSpring(cam.x, m.vx, clamp(cam.x, b.minX, b.maxX), BOUND_OMEGA, dt)
      else {
        cam.x += m.vx * factor
        m.vx *= decay
      }
      if (outY) [cam.y, m.vy] = stepSpring(cam.y, m.vy, clamp(cam.y, b.minY, b.maxY), BOUND_OMEGA, dt)
      else {
        cam.y += m.vy * factor
        m.vy *= decay
      }
      m.traveled = (m.traveled ?? 0) + Math.hypot(cam.x - px, cam.y - py)
      const ex = Math.abs(cam.x - clamp(cam.x, b.minX, b.maxX))
      const ey = Math.abs(cam.y - clamp(cam.y, b.minY, b.maxY))
      if (ex < 0.05 && ey < 0.05 && Math.hypot(m.vx, m.vy) < 0.005) {
        cam.x = clamp(cam.x, b.minX, b.maxX)
        cam.y = clamp(cam.y, b.minY, b.maxY)
        this.motion = null
      }
      return
    }
    if (m.lockAnchor) {
      const [nl, nv] = stepSpring(Math.log(cam.scale), m.vLogScale, m.targetLogScale, m.omega, dt)
      m.vLogScale = nv
      cam.scale = clamp(Math.exp(nl), MIN_SCALE, MAX_SCALE)
      cam.x = m.anchorSX - m.anchorWX * cam.scale
      cam.y = m.anchorSY - m.anchorWY * cam.scale
      if (Math.abs(nl - m.targetLogScale) < 0.0004 && Math.abs(nv) < 0.00005) {
        cam.scale = clamp(Math.exp(m.targetLogScale), MIN_SCALE, MAX_SCALE)
        cam.x = m.anchorSX - m.anchorWX * cam.scale
        cam.y = m.anchorSY - m.anchorWY * cam.scale
        this.motion = null
        this.settleBounds()
      }
      return
    }
    const [nx, nvx] = stepSpring(cam.x, m.vx, m.targetX, m.omega, dt)
    const [ny, nvy] = stepSpring(cam.y, m.vy, m.targetY, m.omega, dt)
    cam.x = nx
    m.vx = nvx
    cam.y = ny
    m.vy = nvy
    if (Math.hypot(cam.x - m.targetX, cam.y - m.targetY) < 0.08 && Math.hypot(m.vx, m.vy) < 0.005) {
      cam.x = m.targetX
      cam.y = m.targetY
      this.motion = null
    }
  }
  private outOfBounds() {
    const b = this.bounds()
    const c = this.cam
    return c.x < b.minX - 0.5 || c.x > b.maxX + 0.5 || c.y < b.minY - 0.5 || c.y > b.maxY + 0.5
  }
  private settleBounds(vx = 0, vy = 0) {
    if (!this.outOfBounds()) return
    if (this.reduced.matches) {
      const b = this.bounds()
      this.cam.x = clamp(this.cam.x, b.minX, b.maxX)
      this.cam.y = clamp(this.cam.y, b.minY, b.maxY)
      this.commit(true)
      return
    }
    this.motion = { mode: 'inertia', vx, vy, last: performance.now() }
    this.schedule()
  }
  private startInertia(vx: number, vy: number) {
    if (this.reduced.matches) return this.settleBounds()
    if (!this.outOfBounds() && Math.hypot(vx, vy) < FLING_MIN_SPEED) return
    this.motion = { mode: 'inertia', vx, vy, last: performance.now() }
    this.schedule()
  }

  // --- Các lệnh camera --------------------------------------------------------------------------------
  /** Bay tới (x, y, scale) theo đường cong tối ưu van Wijk & Nuij (2003). */
  flyTo(targetX: number, targetY: number, targetScale: number, animate = true) {
    this.sync()
    this.stopMotion()
    const s1 = clamp(targetScale, MIN_SCALE, MAX_SCALE)
    const c = this.cam
    const same = Math.hypot(targetX - c.x, targetY - c.y) < 0.5 && Math.abs(s1 - c.scale) < 0.0005
    if (!animate || this.reduced.matches || same || this.vpW <= 0 || this.vpH <= 0) {
      c.x = targetX
      c.y = targetY
      c.scale = s1
      this.commit(true)
      return
    }
    const vpW = this.vpW
    const vpH = this.vpH
    const ux0 = (vpW / 2 - c.x) / c.scale
    const uy0 = (vpH / 2 - c.y) / c.scale
    const w0 = vpW / c.scale
    const ux1 = (vpW / 2 - targetX) / s1
    const uy1 = (vpH / 2 - targetY) / s1
    const w1 = vpW / s1
    const dx = ux1 - ux0
    const dy = uy1 - uy0
    const d2 = dx * dx + dy * dy
    const d1 = Math.sqrt(d2)
    const rho2 = FLY_RHO * FLY_RHO
    const rho4 = rho2 * rho2
    const base = { mode: 'flyTo' as const, ux0, uy0, w0, vpW, vpH, targetX, targetY, targetScale: s1, start: performance.now(), dx, dy, d1, rho2 }
    if (d1 < 1e-3) {
      const S = Math.abs(Math.log(w1 / w0)) / FLY_RHO
      this.motion = { ...base, pureZoom: true, S, zoomDir: w1 < w0 ? -1 : 1, r0: 0, coshr0: 1, sinhr0: 0, duration: clamp(S * 240, 200, 420) }
    } else {
      const b0 = (w1 * w1 - w0 * w0 + rho4 * d2) / (2 * w0 * rho2 * d1)
      const b1 = (w1 * w1 - w0 * w0 - rho4 * d2) / (2 * w1 * rho2 * d1)
      const r0 = Math.asinh(-b0)
      const r1 = Math.asinh(-b1)
      const S = Math.abs(r1 - r0) / FLY_RHO
      this.motion = { ...base, pureZoom: false, S, zoomDir: 0, r0, coshr0: Math.cosh(r0), sinhr0: Math.sinh(r0), duration: clamp(S * 260, 240, 520) }
    }
    this.schedule()
  }

  panBy(dx: number, dy: number) {
    this.fitting = false
    const b = this.bounds()
    const m = this.motion
    const spring = m?.mode === 'spring' && !m.lockAnchor ? m : null
    const targetX = clamp((spring ? spring.targetX : this.cam.x) + dx, b.minX, b.maxX)
    const targetY = clamp((spring ? spring.targetY : this.cam.y) + dy, b.minY, b.maxY)
    if (this.reduced.matches) {
      this.stopMotion()
      this.cam.x = targetX
      this.cam.y = targetY
      this.commit(true)
      return
    }
    this.motion = { mode: 'spring', lockAnchor: false, targetX, targetY, vx: spring?.vx ?? 0, vy: spring?.vy ?? 0, omega: PAN_OMEGA, last: performance.now() }
    this.schedule()
  }

  private zoomAroundSpring(next: number, sx0: number, sy0: number) {
    this.fitting = false
    const s = clamp(next, MIN_SCALE, MAX_SCALE)
    const sx = clamp(sx0, 0, this.vpW)
    const sy = clamp(sy0, 0, this.vpH)
    const c = this.cam
    const anchorWX = (sx - c.x) / c.scale
    const anchorWY = (sy - c.y) / c.scale
    if (this.reduced.matches) {
      this.stopMotion()
      c.scale = s
      c.x = sx - anchorWX * s
      c.y = sy - anchorWY * s
      this.commit(true)
      return
    }
    const m = this.motion
    const v = m?.mode === 'spring' && m.lockAnchor ? m.vLogScale : 0
    this.motion = { mode: 'spring', lockAnchor: true, targetLogScale: Math.log(s), vLogScale: v, anchorSX: sx, anchorSY: sy, anchorWX, anchorWY, omega: ZOOM_OMEGA, last: performance.now() }
    this.schedule()
  }
  private zoomAroundImmediate(next: number, sx0: number, sy0: number) {
    this.fitting = false
    this.stopMotion()
    const sx = clamp(sx0, 0, this.vpW)
    const sy = clamp(sy0, 0, this.vpH)
    const c = this.cam
    const wx = (sx - c.x) / c.scale
    const wy = (sy - c.y) / c.scale
    c.scale = clamp(next, MIN_SCALE, MAX_SCALE)
    c.x = sx - wx * c.scale
    c.y = sy - wy * c.scale
    this.commit(false)
    this.scheduleWheelSettle()
  }
  private scheduleWheelSettle() {
    clearTimeout(this.wheelSettleTimer)
    this.wheelSettleTimer = window.setTimeout(() => {
      this.wheelSettleTimer = 0
      if (this.pointers.size === 0 && !this.motion) {
        if (this.outOfBounds()) this.settleBounds()
        else this.commit(true)
      }
    }, 140)
  }
  /** Bước + − (nút, phím): 1,25 lần, có lò xo; gần 100% thì hít vào 100%. */
  zoomStep(dir: 1 | -1) {
    this.sync()
    const m = this.motion
    const base = m?.mode === 'spring' && m.lockAnchor ? Math.exp(m.targetLogScale) : this.cam.scale
    let next = dir > 0 ? base * ZOOM_STEP : base / ZOOM_STEP
    if (Math.abs(next - 1) < 0.06) next = 1
    this.zoomAroundSpring(clamp(next, MIN_SCALE, MAX_SCALE), this.vpW / 2, this.vpH / 2)
  }
  /** Về 100% quanh tâm khung nhìn. */
  reset100() {
    this.sync()
    this.fitting = false
    const c = this.cam
    const wx = (this.vpW / 2 - c.x) / c.scale
    const wy = (this.vpH / 2 - c.y) / c.scale
    this.flyTo(this.vpW / 2 - wx, this.vpH / 2 - wy, 1)
  }
  fitMetrics() {
    this.sync()
    const v = this.opts.view()
    const s = clamp(Math.min(1, (this.vpW - 24) / v.width, (this.vpH - 24) / v.height), MIN_SCALE, MAX_SCALE)
    return { scale: s, x: (this.vpW - v.width * s) / 2, y: Math.max(12, (this.vpH - v.height * s) / 2) }
  }
  fit(animate = true) {
    this.fitting = true
    const t = this.fitMetrics()
    this.flyTo(t.x, t.y, t.scale, animate)
  }
  /** Đưa một vùng vào giữa khung nhìn (mở nhánh, tìm màn). */
  focusBounds(b: Bounds, animate = true, maxScale = 1) {
    this.sync()
    this.fitting = false
    const v = this.opts.view()
    const s = clamp(Math.min(maxScale, (this.vpW - 48) / b.width, (this.vpH - 48) / b.height), MIN_SCALE, MAX_SCALE)
    const across = v.width * s <= this.vpW
    const x = across ? (this.vpW - v.width * s) / 2 : this.vpW / 2 - (b.x + b.width / 2) * s
    const y = this.vpH / 2 - (b.y + b.height / 2) * s
    this.flyTo(x, y, s, animate)
  }
  /** Kéo bằng minimap: (wx, wy) là toạ độ canvas đặt vào giữa khung nhìn. */
  centerOn(wx: number, wy: number, animate = false) {
    this.fitting = false
    const b = this.bounds()
    const tx = clamp(this.vpW / 2 - wx * this.cam.scale, b.minX, b.maxX)
    const ty = clamp(this.vpH / 2 - wy * this.cam.scale, b.minY, b.maxY)
    if (animate) this.flyTo(tx, ty, this.cam.scale)
    else {
      this.stopMotion()
      this.cam.x = tx
      this.cam.y = ty
      this.commit(false)
    }
  }
  setSpace(on: boolean) {
    this.spaceHeld = on
    this.viewport.classList.toggle('is-space-pan', on)
  }

  // --- Bánh xe chuột, trackpad --------------------------------------------------------------------------
  private normalize(e: WheelEvent): [number, number] {
    let dx = e.deltaX
    let dy = e.deltaY
    if (e.deltaMode === 1) {
      dx *= 24
      dy *= 24
    } else if (e.deltaMode === 2) {
      dx *= this.vpW * 0.85
      dy *= this.vpH * 0.85
    }
    return [dx, dy]
  }
  zoomTarget(factor: number, clientX: number, clientY: number, smooth = false) {
    this.sync()
    const sx = clientX - this.vpLeft
    const sy = clientY - this.vpTop
    const m = this.motion
    const base = smooth && m?.mode === 'spring' && m.lockAnchor ? Math.exp(m.targetLogScale) : this.cam.scale
    if (smooth) this.zoomAroundSpring(base * factor, sx, sy)
    else this.zoomAroundImmediate(this.cam.scale * factor, sx, sy)
  }
  private onWheel(e: WheelEvent) {
    if (this.opts.blocked?.()) return
    if ((e.target as HTMLElement).closest('[data-noscroll]')) return
    e.preventDefault()
    if (e.ctrlKey || e.metaKey) {
      if (this.gesture) return
      const [, dy] = this.normalize(e)
      // Chuột có nấc (deltaY 100, 120...): mỗi nấc khoảng 1,28 lần, đi qua lò xo. Trackpad: theo delta, tức thì.
      const discrete = e.deltaMode !== 0 || (Number.isInteger(e.deltaY) && Math.abs(e.deltaY) >= 50)
      const factor = Math.exp(-clamp(dy, -240, 240) * (discrete ? 0.0025 : 0.008))
      this.zoomTarget(factor, e.clientX, e.clientY, discrete)
      return
    }
    this.sync()
    this.stopMotion()
    this.fitting = false
    let [dx, dy] = this.normalize(e)
    if (e.shiftKey && dx === 0) {
      dx = dy
      dy = 0
    }
    const b = this.bounds()
    const c = this.cam
    const nx = c.x - dx
    const ny = c.y - dy
    c.x = nx < b.minX || nx > b.maxX ? c.x - dx * 0.25 : nx
    c.y = ny < b.minY || ny > b.maxY ? c.y - dy * 0.25 : ny
    c.x = clamp(c.x, b.minX - this.vpW * 0.35, b.maxX + this.vpW * 0.35)
    c.y = clamp(c.y, b.minY - this.vpH * 0.35, b.maxY + this.vpH * 0.35)
    this.commit(false)
    this.scheduleWheelSettle()
  }

  // --- Chuột, bút, cảm ứng -----------------------------------------------------------------------------
  private record(x: number, y: number, t: number) {
    this.samples.push({ x, y, t })
    while (this.samples.length > 2 && this.samples[0].t < t - 95) this.samples.shift()
    if (this.samples.length > 24) this.samples.shift()
  }
  private releaseVelocity(now: number): [number, number] {
    const s = this.samples
    if (s.length < 3) return [0, 0]
    const last = s[s.length - 1]
    if (now - last.t > 85) return [0, 0]
    if (last.t - s[0].t < 16 || Math.hypot(last.x - s[0].x, last.y - s[0].y) < 36) return [0, 0]
    let vx = 0
    let vy = 0
    let init = false
    for (let i = 1; i < s.length; i++) {
      const dt = s[i].t - s[i - 1].t
      if (dt <= 0.25) continue
      const ivx = (s[i].x - s[i - 1].x) / dt
      const ivy = (s[i].y - s[i - 1].y) / dt
      if (!init) {
        vx = ivx
        vy = ivy
        init = true
      } else {
        vx = 0.45 * ivx + 0.55 * vx
        vy = 0.45 * ivy + 0.55 * vy
      }
    }
    if (!init) return [0, 0]
    const sp = Math.hypot(vx, vy)
    if (sp > MAX_FLING_SPEED) {
      vx *= MAX_FLING_SPEED / sp
      vy *= MAX_FLING_SPEED / sp
    }
    return [vx, vy]
  }
  private release(id: number) {
    if (this.viewport.hasPointerCapture(id)) {
      try {
        this.viewport.releasePointerCapture(id)
      } catch {}
    }
  }
  cancelGesture() {
    for (const id of this.pointers.keys()) this.release(id)
    this.pointers.clear()
    this.drag = null
    this.pinch = null
    this.samples.length = 0
    this.viewport.classList.remove('is-panning')
    if (this.outOfBounds() && !this.motion) this.settleBounds()
  }
  private beginDrag(id: number, x: number, y: number, pointerType: string, buttonMask: number, active: boolean) {
    const b = this.bounds()
    this.drag = {
      id,
      pointerType,
      buttonMask,
      active,
      startX: x,
      startY: y,
      lastX: x,
      lastY: y,
      rawX: invertRubber(this.cam.x, b.minX, b.maxX, this.vpW),
      rawY: invertRubber(this.cam.y, b.minY, b.maxY, this.vpH),
    }
    this.samples = [{ x, y, t: performance.now() }]
    if (active) {
      this.fitting = false
      try {
        this.viewport.setPointerCapture(id)
      } catch {}
      this.viewport.classList.add('is-panning')
    }
  }
  private beginPinch() {
    const [p1, p2] = [...this.pointers.values()]
    const mx = (p1.x + p2.x) / 2
    const my = (p1.y + p2.y) / 2
    const sx = mx - this.vpLeft
    const sy = my - this.vpTop
    this.drag = null
    this.fitting = false
    this.pinch = {
      startDist: Math.max(1, Math.hypot(p2.x - p1.x, p2.y - p1.y)),
      startScale: this.cam.scale,
      anchorWX: (sx - this.cam.x) / this.cam.scale,
      anchorWY: (sy - this.cam.y) / this.cam.scale,
    }
    this.samples = [{ x: mx, y: my, t: performance.now() }]
    for (const id of this.pointers.keys()) {
      try {
        this.viewport.setPointerCapture(id)
      } catch {}
    }
    this.viewport.classList.add('is-panning')
  }
  private onDown(e: PointerEvent) {
    if (this.opts.blocked?.()) return
    const m = this.motion
    const caught = m?.mode === 'inertia' && (m.traveled ?? 0) > 8 && Math.hypot(m.vx, m.vy) > 0.15
    this.stopMotion()
    this.sync()
    this.suppressPanClick = caught
    const mouse = e.pointerType === 'mouse'
    const middle = mouse && e.button === 1
    const forcePan = middle || (mouse && e.button === 0 && this.spaceHeld)
    if (mouse && e.button !== 0 && e.button !== 1) return
    const control = (e.target as HTMLElement).closest('button, a, input, select, textarea, summary, [data-noscroll]')
    if (!forcePan && control && !(this.opts.panOk && control.matches(this.opts.panOk))) {
      if (e.pointerType !== 'touch' || this.pointers.size === 0) return
    }
    if (forcePan) e.preventDefault()
    if (mouse) {
      for (const id of this.pointers.keys()) this.release(id)
      this.pointers.clear()
      this.pinch = null
    }
    if (this.pointers.size >= 2) return
    this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, type: e.pointerType })
    if (this.pointers.size === 2) return this.beginPinch()
    this.beginDrag(e.pointerId, e.clientX, e.clientY, e.pointerType, middle ? 4 : 1, forcePan)
  }
  private onMove(e: PointerEvent) {
    const p = this.pointers.get(e.pointerId)
    if (!p) return
    if (e.pointerType === 'mouse' && this.drag && !(e.buttons & this.drag.buttonMask)) return this.cancelGesture()
    const list = e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]
    const latest = list[list.length - 1]
    p.x = latest.clientX
    p.y = latest.clientY
    const c = this.cam
    if (this.pinch && this.pointers.size === 2) {
      e.preventDefault()
      const [p1, p2] = [...this.pointers.values()]
      const mx = (p1.x + p2.x) / 2
      const my = (p1.y + p2.y) / 2
      const dist = Math.max(1, Math.hypot(p2.x - p1.x, p2.y - p1.y))
      c.scale = clamp(this.pinch.startScale * (dist / this.pinch.startDist), MIN_SCALE, MAX_SCALE)
      c.x = mx - this.vpLeft - this.pinch.anchorWX * c.scale
      c.y = my - this.vpTop - this.pinch.anchorWY * c.scale
      this.record(mx, my, latest.timeStamp || performance.now())
      this.commit(false)
      return
    }
    const d = this.drag
    if (!d || d.id !== e.pointerId) return
    if (!d.active) {
      if (Math.hypot(latest.clientX - d.startX, latest.clientY - d.startY) < (d.pointerType === 'touch' ? 6 : 4)) return
      d.active = true
      this.fitting = false
      try {
        this.viewport.setPointerCapture(e.pointerId)
      } catch {}
      this.viewport.classList.add('is-panning')
    }
    e.preventDefault()
    for (const s of list) {
      d.rawX += s.clientX - d.lastX
      d.rawY += s.clientY - d.lastY
      d.lastX = s.clientX
      d.lastY = s.clientY
      this.record(s.clientX, s.clientY, s.timeStamp || performance.now())
    }
    const b = this.bounds()
    c.x = applyRubber(d.rawX, b.minX, b.maxX, this.vpW)
    c.y = applyRubber(d.rawY, b.minY, b.maxY, this.vpH)
    this.commit(false)
  }
  private onUp(e: PointerEvent) {
    if (!this.pointers.has(e.pointerId)) return
    const wasPinch = !!this.pinch
    const wasActive = wasPinch || !!this.drag?.active
    this.release(e.pointerId)
    this.pointers.delete(e.pointerId)
    if (wasPinch && this.pointers.size === 1) {
      this.pinch = null
      const [[id, rem]] = [...this.pointers.entries()]
      this.beginDrag(id, rem.x, rem.y, rem.type, 1, true)
      return
    }
    const [vx, vy] = wasActive ? this.releaseVelocity(e.timeStamp || performance.now()) : [0, 0]
    this.drag = null
    this.pinch = null
    this.samples.length = 0
    this.viewport.classList.remove('is-panning')
    if (wasActive) {
      this.suppressPanClick = true
      if (e.type === 'pointerup') this.startInertia(vx, vy)
      else this.settleBounds()
      if (!this.motion) this.commit(true)
    }
  }
  /** Bấm đúp vào chỗ trống: đang xem toàn bộ thì phóng tới điểm đó, không thì xem toàn bộ. */
  private onDblClick(e: MouseEvent) {
    if (this.opts.blocked?.()) return
    if ((e.target as HTMLElement).closest('button, a, input, select, textarea, summary, [data-node]')) return
    const f = this.fitMetrics()
    if (this.fitting || Math.abs(this.cam.scale - f.scale) < 0.04) {
      this.fitting = false
      const s = clamp(Math.max(1, f.scale * 2), MIN_SCALE, 2)
      const sx = e.clientX - this.vpLeft
      const sy = e.clientY - this.vpTop
      const wx = (sx - this.cam.x) / this.cam.scale
      const wy = (sy - this.cam.y) / this.cam.scale
      this.flyTo(this.vpW / 2 - wx * s, this.vpH / 2 - wy * s, s)
    } else this.fit(true)
  }
}
