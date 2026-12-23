// jsx-runtime của React, chỉ đổi đường dẫn tuyệt đối của file trong public/ thành địa chỉ blob của file đã giải mã (lock.js),
// và của khung con thành frame.html. Nhờ vậy không phải sửa mã nguồn của prototype.
import * as React from 'react/jsx-runtime'
import { useEffect, useState } from 'react'
import { shareUrl } from './router'

type Mga = { urls: Map<string, string>; blobs: Map<string, Blob>; pack(name: string): Promise<unknown> }
export const mga = (window as unknown as { __mga: Mga }).__mga

const file = (s: string) => mga.urls.get(s) ?? s
const css = (s: string) => s.replace(/url\((["']?)(\/assets\/[^"')]+)\1\)/g, (_, _q, f) => `url("${file(f)}")`)

type Props = Record<string, unknown> & { style?: Record<string, unknown> }

/** Ảnh Toàn cảnh luồng: gói ảnh của từng ngôn ngữ chỉ tải khi cần. */
function FlowImg({ src, ...p }: Props & { src: string }) {
  const [, redraw] = useState(0)
  const url = mga.urls.get(src)
  useEffect(() => {
    if (url) return
    let on = true
    void mga.pack(`journey-${src.split('/')[2]}`).then(() => on && redraw((n) => n + 1), () => {})
    return () => {
      on = false
    }
  }, [src, url])
  return React.jsx('img', { ...p, src: url, 'data-src': src } as never)
}

function fix(type: string, props: Props): Props {
  let p = props
  const set = (k: string, v: unknown) => {
    if (v !== p[k]) p = { ...p, [k]: v }
  }
  if (typeof p.src === 'string' && p.src.startsWith('/')) set('src', type === 'iframe' ? `frame.html#${p.src}` : file(p.src))
  if (typeof p.poster === 'string') set('poster', file(p.poster))
  if (type === 'a' && typeof p.href === 'string' && p.href.startsWith('/')) set('href', shareUrl(p.href))
  const bg = p.style?.backgroundImage
  if (typeof bg === 'string' && bg.includes('url(')) set('style', { ...p.style, backgroundImage: css(bg) })
  return p
}

type Jsx = (type: never, props: never, key?: never) => unknown
const wrap = (f: Jsx) => (type: unknown, props: Props, key?: unknown) => {
  if (typeof type !== 'string') return f(type as never, props as never, key as never)
  if (type === 'img' && typeof props.src === 'string' && props.src.startsWith('/journey/')) return f(FlowImg as never, props as never, key as never)
  return f(type as never, fix(type, props) as never, key as never)
}
export const Fragment = React.Fragment
export const jsx = wrap(React.jsx as unknown as Jsx)
export const jsxs = wrap(React.jsxs as unknown as Jsx)
