'use client'

import { Eye, EyeOff, Languages, PanelLeft, RotateCcw, Ruler, SlidersHorizontal, Smartphone } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Toggle } from '@/components/ui/toggle'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { ui, type UiLang } from '@/i18n/ui'
import type { ViewState } from '@/lib/url-state'
import { ShotButton } from './ShotButton'

type Props = {
  view: ViewState
  lang: UiLang
  landscape: boolean
  zoomPct: number
  onChange: (patch: Partial<ViewState>) => void
  onReset: () => void
  onToggleSide: () => void
  /** Case đang xem (tên tệp ảnh chụp); trang tài liệu không có điện thoại nên nút chụp tắt. */
  caseId: string
  isDoc: boolean
  /** Nút Bình luận (v3.20), chỉ có khi tính năng đang bật. */
  extra?: React.ReactNode
}

/** Thanh công cụ (toolbar của v2.29). */
export function Toolbar({ view, lang, landscape, zoomPct, onChange, onReset, onToggleSide, caseId, isDoc, extra }: Props) {
  const one = <T,>(v: T[], f: (x: T) => void) => v.length && f(v[0])

  // Các nút chọn chế độ: trên máy tính nằm thẳng trên thanh; dưới 768 gom vào menu 表示設定 để thanh còn một hàng (v3.03).
  const controls = (
    <>
      <ToggleGroup
        variant="outline"
        size="sm"
        spacing={0}
        aria-label={ui(lang, 'appLang')}
        value={[view.lang]}
        onValueChange={(v: string[]) => one(v, (x) => onChange({ lang: x as ViewState['lang'] }))}
      >
        <ToggleGroupItem value="ja" data-testid="lang-ja">
          <Languages data-icon="inline-start" />
          日本語
        </ToggleGroupItem>
        <ToggleGroupItem value="en" data-testid="lang-en">
          English
        </ToggleGroupItem>
      </ToggleGroup>

      <Tooltip disabled={landscape}>
        <TooltipTrigger render={<span />}>
          <ToggleGroup
            variant="outline"
            size="sm"
            spacing={0}
            aria-label={ui(lang, 'orient')}
            disabled={!landscape}
            value={[landscape ? view.or : 'port']}
            onValueChange={(v: string[]) => one(v, (x) => onChange({ or: x as ViewState['or'] }))}
          >
            <ToggleGroupItem value="port" data-testid="or-port">
              <Smartphone data-icon="inline-start" />
              {ui(lang, 'dir')}
            </ToggleGroupItem>
            <ToggleGroupItem value="land" data-testid="or-land">
              <Smartphone data-icon="inline-start" className="rotate-90" />
              {ui(lang, 'land')}
            </ToggleGroupItem>
          </ToggleGroup>
        </TooltipTrigger>
        <TooltipContent>{ui(lang, 'portOnly')}</TooltipContent>
      </Tooltip>

      <ToggleGroup
        variant="outline"
        size="sm"
        spacing={0}
        aria-label={ui(lang, 'device')}
        value={[view.dev]}
        onValueChange={(v: string[]) => one(v, (x) => onChange({ dev: x as ViewState['dev'] }))}
      >
        <ToggleGroupItem value="ios" data-testid="dev-ios">
          iPhone
        </ToggleGroupItem>
        <ToggleGroupItem value="android" data-testid="dev-android">
          Android
        </ToggleGroupItem>
      </ToggleGroup>

      <Toggle variant="outline" size="sm" pressed={view.notes} onPressedChange={(p) => onChange({ notes: p })} data-testid="notes-toggle">
        {view.notes ? <EyeOff data-icon="inline-start" /> : <Eye data-icon="inline-start" />}
        {ui(lang, view.notes ? 'hideN' : 'showN')}
      </Toggle>

      <Tooltip>
        <TooltipTrigger
          render={
            <Toggle
              variant="outline"
              size="sm"
              pressed={view.zoom === 'real'}
              onPressedChange={(p) => onChange({ zoom: p ? 'real' : 'fit' })}
              disabled={isDoc}
              data-testid="zoom-toggle"
            />
          }
        >
          <Ruler data-icon="inline-start" />
          {ui(lang, 'real')}
          {!isDoc && (
            <span className="text-muted-foreground tabular-nums" data-testid="zoom-pct">
              {zoomPct}%
            </span>
          )}
        </TooltipTrigger>
        <TooltipContent side="bottom" align="end" className="max-w-80">
          {ui(lang, 'realTip')}
        </TooltipContent>
      </Tooltip>
    </>
  )
  return (
    <div className="flex flex-wrap items-center gap-2" data-testid="toolbar">
      <Button variant="outline" size="icon-sm" className="md:hidden" aria-label={ui(lang, 'caseList')} onClick={onToggleSide}>
        <PanelLeft />
      </Button>
      {/* Nút Bình luận nằm cùng hàng tiêu đề để hàng nút bên dưới không bị đẩy xuống thêm một hàng. */}
      <div className="contents md:flex md:basis-full md:items-center md:gap-2 2xl:contents">
      <h1 className="me-auto min-w-0 flex-1 truncate text-base font-semibold tracking-tight whitespace-nowrap md:text-xl 2xl:flex-none">
        {ui(lang, 'title')}
      </h1>
        {extra}
      </div>

      <div className="contents max-md:hidden">{controls}</div>
      <Popover>
        <PopoverTrigger render={<Button variant="outline" size="icon-sm" className="md:hidden" aria-label={ui(lang, 'view')} data-testid="view-menu" />}>
          <SlidersHorizontal />
        </PopoverTrigger>
        <PopoverContent align="end" className="w-auto max-w-[calc(100vw-2rem)] items-start gap-2 p-3" aria-label={ui(lang, 'view')} data-testid="view-pop">
          {controls}
        </PopoverContent>
      </Popover>

      <Button variant="outline" size="sm" className="max-md:w-8 max-md:px-0" onClick={onReset} data-testid="reset">
        <RotateCcw data-icon="inline-start" />
        <span className="max-md:sr-only">{ui(lang, 'reset')}</span>
      </Button>

      <ShotButton id={caseId} view={view} land={landscape && view.or === 'land'} lang={lang} disabled={isDoc} />
    </div>
  )
}
