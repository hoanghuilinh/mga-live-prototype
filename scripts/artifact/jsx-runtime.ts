// jsx-runtime của React, chỉ đổi đường dẫn tuyệt đối của file trong public/ và của khung con thành tương đối:
// artifact không nằm ở gốc tên miền. Nhờ vậy không phải sửa mã nguồn của prototype.
import * as React from 'react/jsx-runtime'
import { shareUrl } from './router'

const file = (s: string) => s.replace(/^\/(assets|journey)\/(?=.)/, '$1/')
const css = (s: string) => s.replace(/url\((["']?)\/(assets|journey)\//g, 'url($1$2/')

type Props = Record<string, unknown> & { style?: Record<string, unknown> }
function fix(type: unknown, props: Props): Props {
  if (typeof type !== 'string') return props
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
const wrap = (f: Jsx) => (type: unknown, props: Props, key?: unknown) => f(type as never, fix(type, props) as never, key as never)
export const Fragment = React.Fragment
export const jsx = wrap(React.jsx as unknown as Jsx)
export const jsxs = wrap(React.jsxs as unknown as Jsx)
