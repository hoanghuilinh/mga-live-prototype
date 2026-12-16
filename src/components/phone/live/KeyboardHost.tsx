'use client'
// Bàn phím nằm ngoài vùng .dark của màn live (bàn phím luôn sáng, docs/01 3c.6).
import { Keyboard } from '@/components/device/Keyboard'
import { commentActions } from '@/lib/sim/actions'
import { usePhoneEnv, useSim, useSimApi } from '@/lib/sim/context'

export function KeyboardHost() {
  const { lang } = usePhoneEnv()
  const a = commentActions(useSimApi(), lang)
  const show = useSim((x) => x.kb && !x.overlay)
  const canSend = useSim((x) => !!x.draft.trim())
  if (!show) return null
  return (
    <div data-kbzone>
      <Keyboard onKey={a.key} onSend={a.submit} canSend={canSend} />
    </div>
  )
}
