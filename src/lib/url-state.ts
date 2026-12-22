// Trạng thái trình bày nằm trên link để gửi cho người khác mở đúng màn:
// /case/a8?lang=en&dev=android&or=land&phase=2&notes=1&zoom=real
// Mặc định (không ghi trên link): lang=ja, dev=ios, or=port, phase=1, ẩn mô tả (như v2.29), zoom=fit.

export type Lang = 'ja' | 'en'
export type Device = 'ios' | 'android'
export type Orientation = 'port' | 'land'
export type Phase = 1 | 2
export type Zoom = 'fit' | 'real'

export type ViewState = {
  lang: Lang
  dev: Device
  or: Orientation
  phase: Phase
  notes: boolean
  zoom: Zoom
}

export const DEFAULT_VIEW: ViewState = { lang: 'ja', dev: 'ios', or: 'port', phase: 1, notes: false, zoom: 'fit' }

type Params = { get(name: string): string | null }

export function parseView(p: Params): ViewState {
  return {
    lang: p.get('lang') === 'en' ? 'en' : 'ja',
    dev: p.get('dev') === 'android' ? 'android' : 'ios',
    or: p.get('or') === 'land' ? 'land' : 'port',
    phase: p.get('phase') === '2' ? 2 : 1,
    notes: p.get('notes') === '1',
    zoom: p.get('zoom') === 'real' ? 'real' : 'fit',
  }
}

export function viewQuery(v: ViewState): string {
  const q = new URLSearchParams()
  if (v.lang !== DEFAULT_VIEW.lang) q.set('lang', v.lang)
  if (v.dev !== DEFAULT_VIEW.dev) q.set('dev', v.dev)
  if (v.or !== DEFAULT_VIEW.or) q.set('or', v.or)
  if (v.phase !== DEFAULT_VIEW.phase) q.set('phase', String(v.phase))
  if (v.notes) q.set('notes', '1')
  if (v.zoom !== DEFAULT_VIEW.zoom) q.set('zoom', v.zoom)
  const s = q.toString()
  return s ? `?${s}` : ''
}

export function caseHref(id: string, v: ViewState) {
  return `/case/${id}${viewQuery(v)}`
}

/** Link case kèm bình luận đang mở (?comment=<id>, v3.20). */
export function commentHref(id: string, v: ViewState, comment: string | null) {
  const h = caseHref(id, v)
  return comment ? `${h}${h.includes('?') ? '&' : '?'}comment=${comment}` : h
}
