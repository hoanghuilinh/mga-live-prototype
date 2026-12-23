// Điểm vào của bản artifact: cùng các trang với src/app, chỉ thay định tuyến của Next.
import { Activity, useLayoutEffect, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { getCase } from '@/cases/registry'
import { ComparePage } from '@/components/compare/ComparePage'
import { JourneyView } from '@/components/journey/JourneyView'
import { EmbedPhone } from '@/components/shell/EmbedPhone'
import { Shell } from '@/components/shell/Shell'
import { TooltipProvider } from '@/components/ui/tooltip'
import { COMPARE } from '@/data/compare'
import { mga } from './jsx-runtime'
import { usePathname } from './router'

// Tải file trong khung của claude.ai phải qua quyền downloads (đã khai trên artifact); mở ngoài claude.ai thì tải như thường.
type Downloads = { save(r: { filename: string; data: Blob }): Promise<unknown> }
const claude = (window as unknown as { claude?: { use(n: string): Promise<Downloads | null> } }).claude
const blobs = new Map<string, Blob>()
const make = URL.createObjectURL.bind(URL)
const drop = URL.revokeObjectURL.bind(URL)
URL.createObjectURL = (b: Blob | MediaSource) => {
  const u = make(b)
  if (b instanceof Blob) blobs.set(u, b)
  return u
}
URL.revokeObjectURL = (u) => {
  blobs.delete(u)
  drop(u)
}

// Artifact không có máy chủ: /api trả 404 như bản chưa cấu hình, phần bình luận tự ẩn.
// Chụp màn hình đọc ảnh bằng fetch, mà khung của claude.ai chặn fetch tới blob: trả thẳng từ bộ nhớ.
const realFetch = window.fetch.bind(window)
window.fetch = (input, init) => {
  const u = typeof input === 'string' ? input : ''
  if (u.startsWith('/api/')) return Promise.resolve(new Response(null, { status: 404 }))
  const b = blobs.get(u) ?? mga.blobs.get(u)
  return b ? Promise.resolve(new Response(b, { headers: { 'content-type': b.type } })) : realFetch(input, init)
}
const saver = claude?.use('downloads').catch(() => null)
const nativeClick = HTMLAnchorElement.prototype.click
HTMLAnchorElement.prototype.click = function () {
  const data = this.download ? blobs.get(this.href) : undefined
  if (!data || !saver) return nativeClick.call(this)
  const filename = this.download
  void saver.then((d) => d?.save({ filename, data })).catch(() => {})
}

/** Giữ tối đa 3 trang gần nhất ở dạng ẩn, như Next khi bật cacheComponents (bfcache-state-manager). */
type Entry = { key: string; val: string }
function Recent({ k, val, render }: { k: string; val: string; render: (val: string, key: string) => ReactNode }) {
  const [list, setList] = useState<Entry[]>([{ key: k, val }])
  let l = list
  if (l[0].key !== k || l[0].val !== val) {
    l = [{ key: k, val }, ...l.filter((e) => e.key !== k)].slice(0, 3)
    setList(l)
  }
  return l.map((e) => (
    <Activity key={e.key} mode={e.key === k ? 'visible' : 'hidden'}>
      {render(e.val, e.key)}
    </Activity>
  ))
}

const PAGE: Record<string, (id: string) => ReactNode> = {
  case: (id) => <Shell id={getCase(id) ? id : 'a1'} />,
  embed: (id) => <EmbedPhone id={getCase(id) && !getCase(id)?.doc ? id : 'a1'} />,
  compare: (t) => (COMPARE[t] ? <ComparePage topic={t} /> : <Shell id="a1" />),
  journey: () => <JourneyView />,
}
const TITLE: Record<string, string> = { compare: '比較 · MGA Live', journey: '全体フロー · MGA Live' }

function App() {
  const [, s = 'case', param = ''] = usePathname().split('/')
  const seg = PAGE[s] ? s : 'case'
  useLayoutEffect(() => {
    document.title = TITLE[seg] ?? 'MGA Live prototype'
  }, [seg, param])
  return (
    <TooltipProvider>
      <Recent k={seg} val={param} render={(v, sg) => <Recent k={v} val={v} render={PAGE[sg]} />} />
    </TooltipProvider>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
