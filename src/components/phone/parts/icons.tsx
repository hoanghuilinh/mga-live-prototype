'use client'
// Icon đổi theo máy như LUC của v2.29: Android dùng mũi tên, dấu ba chấm dọc, Share2.
import { ArrowLeft, ChevronLeft, Ellipsis, EllipsisVertical, Share, Share2, type LucideProps } from 'lucide-react'
import { usePhoneEnv } from '@/lib/sim/context'

export function BackIcon(p: LucideProps) {
  const { dev } = usePhoneEnv()
  return dev === 'android' ? <ArrowLeft {...p} /> : <ChevronLeft {...p} />
}
export function DotsIcon(p: LucideProps) {
  const { dev } = usePhoneEnv()
  return dev === 'android' ? <EllipsisVertical {...p} /> : <Ellipsis {...p} />
}
export function ShareIcon(p: LucideProps) {
  const { dev } = usePhoneEnv()
  return dev === 'android' ? <Share2 {...p} /> : <Share {...p} />
}
