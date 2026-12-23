// Thay lớp định tuyến của Next khi đóng gói thành artifact claude.ai (scripts/artifact/build.mjs).
// Trong artifact chỉ có một trang, địa chỉ chỉ mang được "#ten" (chữ, số, gạch nối). Module này giữ một địa chỉ ảo
// (/case/a8?lang=en) và ghi nó lên thanh địa chỉ thành #a8--lang-en, nên link gửi đi vẫn mở đúng màn.
import { useMemo, useSyncExternalStore, type AnchorHTMLAttributes, type MouseEvent, type ReactNode } from 'react'
import { fromHash, toHash } from './hash'

declare const __ARTIFACT_URL__: string

const real = window.location
const raw = real.hash.startsWith('#/')
let cur = new URL(fromHash(real.hash), 'http://x')
const subs = new Set<() => void>()
const emit = () => subs.forEach((f) => f())
const subscribe = (f: () => void) => {
  subs.add(f)
  return () => void subs.delete(f)
}

function sync() {
  const next = new URL(fromHash(real.hash), 'http://x')
  if (next.href === cur.href) return
  cur = next
  emit()
}
window.addEventListener('popstate', sync)
window.addEventListener('hashchange', sync)

function write(kind: 'pushState' | 'replaceState', state: unknown, url?: string | URL | null) {
  if (url == null) return
  cur = new URL(String(url), cur)
  const h = `#${raw ? cur.pathname + cur.search : toHash(cur.pathname + cur.search)}`
  if (h !== real.hash) {
    const oldURL = real.href
    window.history[kind](state, '', h)
    // pushState không tự báo: trang claude.ai theo dõi hashchange để cập nhật thanh địa chỉ và link Chia sẻ.
    window.dispatchEvent(new HashChangeEvent('hashchange', { oldURL, newURL: real.href }))
  }
  emit()
}

/** Thay window.location trong mã nguồn (build.mjs đổi tên lúc đóng gói). */
export const vloc = {
  get pathname() {
    return cur.pathname
  },
  get search() {
    return cur.search
  },
  get origin() {
    return __ARTIFACT_URL__
  },
}
/** Thay window.history. */
export const vhist = {
  get state(): unknown {
    return window.history.state
  },
  pushState: (s: unknown, _t: string, u?: string | URL | null) => write('pushState', s, u),
  replaceState: (s: unknown, _t: string, u?: string | URL | null) => write('replaceState', s, u),
  back: () => window.history.back(),
}

export const usePathname = () => useSyncExternalStore(subscribe, () => cur.pathname)
export function useSearchParams() {
  const s = useSyncExternalStore(subscribe, () => cur.search)
  return useMemo(() => new URLSearchParams(s), [s])
}
const router = {
  push: (u: string) => void write('pushState', null, u),
  replace: (u: string) => void write('replaceState', null, u),
}
export const useRouter = () => router

/** Link đầy đủ tới đúng màn, cho link mở tab mới. */
export const shareUrl = (url: string) => `${__ARTIFACT_URL__}#${toHash(url)}`

// href chỉ là #ten: link đầy đủ tới claude.ai bị khung của artifact bắt trước và mở ra ngoài, bấm không chuyển màn.
type LinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & { href: string; children?: ReactNode }
export default function Link({ href, onClick, ...p }: LinkProps) {
  const click = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e)
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    router.push(href)
  }
  return <a {...p} href={`#${toHash(href)}`} onClick={click} />
}
