'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { DeviceFrame } from '@/components/device/DeviceFrame'
import { PlaceholderScreen } from '@/components/phone/PlaceholderScreen'
import { Phone } from '@/components/phone/Phone'
import { PORTED } from '@/cases/defs'
import { caseForPhase, getCase, resolveCase } from '@/cases/registry'
import { ui, type UiLang } from '@/i18n/ui'
import { commentHref, parseView, type Phase, type ViewState } from '@/lib/url-state'
import { cn } from '@/lib/utils'
import { useComments } from '@/lib/comments/client'
import { CaseComments, CasePins, useCaseComments } from './CaseComments'
import { DocPage } from './DocPages'
import { NotesPanel } from './NotesPanel'
import { Sidebar } from './Sidebar'
import { Toolbar } from './Toolbar'

export function Shell({ id }: { id: string }) {
  const router = useRouter()
  const params = useSearchParams()
  const view = parseView(params)
  const lang: UiLang = view.lang === 'ja' ? 'ja' : 'vi'
  const [sideOpen, setSideOpen] = useState(false)
  const [run, setRun] = useState(0)

  // Phase 2 thay case (a1 → p12...), case P luôn ở phase 2: sửa link cho đúng như loadCase của v2.29.
  const resolved = resolveCase(id, view.phase)
  const needsFix = resolved.id !== id || resolved.phase !== view.phase
  useEffect(() => {
    if (needsFix) router.replace(commentHref(resolved.id, { ...view, phase: resolved.phase }, params.get('comment')), { scroll: false })
  })

  const c = getCase(resolved.id)!
  const landscape = !c.doc && c.landscape
  const or = landscape ? view.or : 'port'

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  const go = useCallback(
    (patch: Partial<ViewState>, target = resolved.id, comment = target === resolved.id ? params.get('comment') : null) => router.replace(commentHref(target, { ...view, ...patch }, comment), { scroll: false }),
    [router, view, params, resolved.id],
  )
  const setPhase = (p: Phase) => go({ phase: p }, caseForPhase(resolved.id, p))

  const cm = useComments()
  const cc = useCaseComments({ cm, id: resolved.id, view: { ...view, phase: resolved.phase }, doc: !!c.doc, run: `${resolved.id}:${run}`, active: params.get('comment'), onView: (p, comment) => go(p, resolved.id, comment) })

  // Vừa màn (mặc định): thu nhỏ cả khung bằng CSS zoom, không phóng to quá 100%, tối thiểu 50% (applyZoom của v2.29); cửa sổ hẹp hơn máy ở 50% (điện thoại, máy ngang) thì thu tiếp cho vừa bề ngang.
  const mainRef = useRef<HTMLElement>(null)
  const wrapRef = useRef<HTMLDivElement>(null)
  const [zoom, setZoom] = useState(1)
  useLayoutEffect(() => {
    const main = mainRef.current
    const wrap = wrapRef.current
    if (!main || !wrap) return
    const fit = () => {
      const dev = wrap.firstElementChild as HTMLElement | null
      if (!dev) return
      const cs = getComputedStyle(main)
      const availW = main.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 16
      const top = wrap.getBoundingClientRect().top - main.getBoundingClientRect().top + main.scrollTop
      const availH = main.clientHeight - top - 20
      let z = Math.min(1, availW / dev.offsetWidth)
      // Cửa sổ hẹp (điện thoại, dưới 768): chỉ vừa bề ngang, trang cuộn dọc, để máy đủ lớn mà chạm.
      if (view.zoom !== 'real' && window.innerWidth >= 768) z = Math.min(z, availH / dev.offsetHeight)
      z = Math.max(Math.min(0.5, availW / dev.offsetWidth), z)
      setZoom(z < 0.999 ? z : 1)
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(main)
    // Máy tự xoay khi đổi màn (live ngang, tổng kết dọc): tính lại độ thu nhỏ.
    ro.observe(wrap)
    return () => ro.disconnect()
  }, [view.zoom, view.dev, or, c.doc, view.notes])

  return (
    <div className="flex h-dvh overflow-hidden">
      <aside
        data-testid="sidebar"
        aria-label={ui(lang, 'sideLabel')}
        className={cn(
          'z-40 w-[300px] shrink-0 border-r bg-sidebar text-sidebar-foreground max-md:fixed max-md:inset-y-0 max-md:left-0 max-md:shadow-lg max-md:transition-transform',
          !sideOpen && 'max-md:-translate-x-full',
        )}
      >
        <Sidebar current={resolved.id} view={{ ...view, phase: resolved.phase }} lang={lang} onPhase={setPhase} onNavigate={() => setSideOpen(false)} notes={cc.notes} />
      </aside>
      {sideOpen && <div className="fixed inset-0 z-30 bg-black/30 md:hidden" onClick={() => setSideOpen(false)} aria-hidden />}

      <main ref={mainRef} className={cn('flex min-w-0 flex-1 flex-col overflow-auto px-4 pt-5 pb-8 md:px-8', cc.popup && 'max-md:pb-[62dvh]')}>
        <Toolbar
          view={view}
          lang={lang}
          landscape={landscape}
          zoomPct={Math.round(zoom * 100)}
          onChange={(p) => go(p)}
          onReset={() => setRun((n) => n + 1)}
          onToggleSide={() => setSideOpen((o) => !o)}
          caseId={resolved.id}
          isDoc={!!c.doc}
          extra={cc.button(lang)}
        />
        <div data-stage className="flex flex-1 flex-col pt-3">
          {c.doc ? (
            <DocPage kind={c.doc} id={resolved.id} view={{ ...view, phase: resolved.phase }} lang={lang} />
          ) : (
            <div className="my-auto flex flex-wrap items-start justify-center gap-x-12 gap-y-9 py-2">
              <div ref={wrapRef} className="relative flex-none" style={{ zoom }} data-testid="phwrap" onPointerDownCapture={cc.onTouch} onKeyDownCapture={cc.onTouch}>
                {PORTED[resolved.id] ? (
                  <Phone
                    key={`${resolved.id}:${run}`}
                    id={resolved.id}
                    def={PORTED[resolved.id]}
                    p2={resolved.phase === 2}
                    dev={view.dev}
                    or={or}
                    lang={view.lang}
                    onScene={cc.onScene}
                  />
                ) : (
                  <DeviceFrame dev={view.dev} or={or} lang={view.lang}>
                    <PlaceholderScreen key={run} id={resolved.id} lang={view.lang} />
                  </DeviceFrame>
                )}
                <CasePins cc={cc} dev={view.dev} zoom={zoom} lang={lang} />
              </div>
              {view.notes && <NotesPanel c={c} phase={resolved.phase} lang={lang} />}
            </div>
          )}
        </div>
      </main>
      <CaseComments cc={cc} lang={lang} />
    </div>
  )
}
