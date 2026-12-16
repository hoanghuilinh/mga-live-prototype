'use client'

// Nút Chụp màn hình / スクリーンショット (shotTake, shotCopy, shotSave của v2.29): chụp màn điện thoại đúng độ phân giải
// máy thật (iPhone 16: 1179 × 2556, Pixel 8: 1080 × 2400), tự sao chép vào clipboard, có nút Tải về. Phím tắt S.
import { toBlob } from 'html-to-image'
import { Check, Copy, Download, LoaderCircle, Scan, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { CHANGELOG } from '@/data/changelog'
import { ui, type UiLang } from '@/i18n/ui'
import type { ViewState } from '@/lib/url-state'

type Shot = { blob: Blob; url: string; name: string; size: string }
type Done = '' | 'copy' | 'dl'

const pad = (n: number) => String(n).padStart(2, '0')

/** Tên tệp: MGA-Live_A8_JA_iPhone_ngang_v3.01_142530.png (shotName của v2.29). */
function shotName(id: string, view: ViewState, land: boolean) {
  const d = new Date()
  const os = view.dev === 'android' ? 'Android' : 'iPhone'
  return `MGA-Live_${id.toUpperCase()}_${view.lang === 'ja' ? 'JA' : 'EN'}_${os}${land ? '_ngang' : ''}_${CHANGELOG[0][0]}_${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}.png`
}

/** Chớp trắng trên màn khi chụp (shotFlash); bỏ khi người dùng tắt chuyển động. */
function flash(ph: HTMLElement) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const f = document.createElement('div')
  f.dataset.shotflash = ''
  f.style.cssText = 'position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none;z-index:200'
  ph.appendChild(f)
  f.animate([{ opacity: 0 }, { opacity: 0.85, offset: 0.25 }, { opacity: 0 }], { duration: 420, easing: 'ease-out' }).onfinish = () => f.remove()
}

async function capture(ph: HTMLElement, dev: ViewState['dev'], land: boolean) {
  // Kích thước thật của màn (Android 873,33 pt): đọc từ style, offsetHeight làm tròn.
  const w = parseFloat(ph.style.width) || ph.offsetWidth
  const h = parseFloat(ph.style.height) || ph.offsetHeight
  const ios = dev === 'ios'
  const long = ios ? 2556 : 2400
  const short = ios ? 1179 : 1080
  const blob = await toBlob(ph, {
    width: w,
    height: h,
    pixelRatio: 1,
    canvasWidth: land ? long : short,
    canvasHeight: land ? short : long,
    cacheBust: false,
    // Ảnh như máy chụp: góc vuông, không có thanh home, không có lớp chớp. Bản sao mang cả left và inset-inline-start
    // (30 pt, vị trí màn trong khung máy) nên phải đặt cả hai về 0, không thì ảnh lệch.
    style: { borderRadius: '0', left: '0', top: '0', insetInlineStart: '0', insetBlockStart: '0', margin: '0' },
    filter: (n) => !(n instanceof HTMLElement && (n.dataset.testid === 'home-indicator' || 'shotflash' in n.dataset)),
  })
  if (!blob) throw new Error('blob')
  const bmp = await createImageBitmap(blob)
  const size = `${bmp.width} × ${bmp.height}`
  bmp.close()
  return { blob, size }
}

type Props = { id: string; view: ViewState; land: boolean; lang: UiLang; disabled: boolean }

export function ShotButton({ id, view, land, lang, disabled }: Props) {
  const t = (k: Parameters<typeof ui>[1]) => ui(lang, k)
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [shot, setShot] = useState<Shot | null>(null)
  const [done, setDone] = useState<Done>('')
  const [warn, setWarn] = useState('')
  const busyRef = useRef(false)

  const copy = useCallback(
    async (blob: Blob | Promise<Blob>) => {
      if (!(navigator.clipboard && window.ClipboardItem && navigator.clipboard.write)) return false
      try {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': Promise.resolve(blob) })])
        return true
      } catch {
        return false
      }
    },
    [],
  )

  const take = useCallback(async () => {
    const ph = document.querySelector<HTMLElement>('[data-testid=phone]')
    if (busyRef.current || !ph) return
    busyRef.current = true
    setBusy(true)
    setDone('')
    setWarn('')
    flash(ph)
    // Hai khung hình để chớp kịp vẽ trước khi chụp (như v2.29).
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
    const job = capture(ph, view.dev, land)
    // Sao chép ngay trong lượt bấm (trình duyệt chỉ cho ghi clipboard khi có thao tác của người dùng).
    const copied = copy(job.then((x) => x.blob))
    try {
      const { blob, size } = await job
      setShot((old) => {
        if (old) URL.revokeObjectURL(old.url)
        return { blob, url: URL.createObjectURL(blob), name: shotName(id, view, land), size }
      })
      const ok = await copied
      setDone(ok ? 'copy' : '')
      if (!ok) setWarn(t('shotNoCopy'))
    } catch {
      setShot(null)
      setWarn(t('shotErr'))
    } finally {
      busyRef.current = false
      setBusy(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [copy, id, view.dev, view.lang, land, lang])

  const save = () => {
    if (!shot) return
    try {
      const a = document.createElement('a')
      a.href = shot.url
      a.download = shot.name
      document.body.appendChild(a)
      a.click()
      a.remove()
      setDone('dl')
      setWarn('')
    } catch {
      setWarn(t('shotSaveFail'))
    }
  }

  // Phím tắt S: mở và chụp; đang mở thì chụp lại. Bỏ qua khi đang gõ trong ô nhập.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tg = e.target as HTMLElement | null
      if (tg?.closest?.('input,textarea,select,[contenteditable="true"]')) return
      if ((e.key === 's' || e.key === 'S') && !e.metaKey && !e.ctrlKey && !e.altKey && !disabled) {
        e.preventDefault()
        setOpen(true)
        take()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [take, disabled])

  return (
    <Popover
      open={open}
      onOpenChange={(o, d) => {
        // Bấm nút khi đang mở: chụp lại, giữ bảng (v2.29).
        if (!o && d.reason === 'trigger-press') {
          take()
          return
        }
        setOpen(o)
        if (o) take()
      }}
    >
      <PopoverTrigger
        render={<Button variant="outline" size="sm" className="max-md:w-8 max-md:px-0" disabled={disabled} aria-keyshortcuts="S" data-testid="shot-btn" />}
      >
        <Scan data-icon="inline-start" />
        {/* Dưới 768 chỉ còn icon (thanh công cụ một hàng, v3.03); chữ vẫn là tên cho trình đọc màn hình. */}
        <span className="max-md:sr-only">{t('shot')}</span>
        <kbd className="pointer-events-none inline-flex max-md:hidden pointer-coarse:hidden h-5 min-w-5 items-center justify-center rounded-sm bg-muted px-1 font-sans text-xs font-medium text-muted-foreground">
          S
        </kbd>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 gap-2.5 p-3" aria-label={t('shotT')} data-testid="shot-pop">
        <div className="flex items-center justify-between gap-2 ps-1">
          <h4 className="text-sm font-semibold">{t('shotT')}</h4>
          <Button variant="ghost" size="icon-sm" aria-label={t('shotClose')} onClick={() => setOpen(false)}>
            <X />
          </Button>
        </div>
        <div className="grid max-h-[300px] min-h-[120px] place-items-center overflow-hidden rounded-xl bg-muted" data-testid="shot-img">
          {busy ? (
            <span role="status" className="inline-flex items-center gap-2 text-xs text-muted-foreground">
              <LoaderCircle className="size-4 animate-spin" aria-hidden />
              {t('shotBusy')}
            </span>
          ) : (
            shot && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={shot.url} alt={t('shotT')} className="block max-h-[296px] max-w-full" />
            )
          )}
        </div>
        {shot && !busy && (
          <div className="grid gap-0.5 ps-1 text-xs text-muted-foreground">
            <span className="break-all text-foreground" data-testid="shot-name">
              {shot.name}
            </span>
            <span className="tabular-nums" data-testid="shot-size">
              {shot.size}
            </span>
          </div>
        )}
        {warn && (
          <p role="alert" className="ps-1 text-xs text-destructive">
            {warn}
          </p>
        )}
        <div className="grid grid-cols-2 gap-2">
          <Button
            size="sm"
            disabled={!shot || busy}
            onClick={async () => {
              if (!shot) return
              const ok = await copy(shot.blob)
              setDone(ok ? 'copy' : '')
              setWarn(ok ? '' : t('shotNoCopy'))
            }}
            data-testid="shot-copy"
          >
            {done === 'copy' ? <Check data-icon="inline-start" /> : <Copy data-icon="inline-start" />}
            {t(done === 'copy' ? 'shotCopied' : 'shotCopy')}
          </Button>
          <Button variant="outline" size="sm" disabled={!shot || busy} onClick={save} data-testid="shot-dl">
            {done === 'dl' ? <Check data-icon="inline-start" /> : <Download data-icon="inline-start" />}
            {t(done === 'dl' ? 'shotSaved' : 'shotDl')}
          </Button>
        </div>
        <p className="ps-1 text-xs text-muted-foreground">{t('shotTip')}</p>
      </PopoverContent>
    </Popover>
  )
}
