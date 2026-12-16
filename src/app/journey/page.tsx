import { Suspense } from 'react'
import type { Metadata } from 'next'
import { JourneyView } from '@/components/journey/JourneyView'

export const metadata: Metadata = { title: '全体フロー · MGA Live' }

/** Toàn cảnh luồng: mọi màn trên một canvas (ảnh thật, nhánh trạng thái và lỗi, bấm để chạy thử). */
export default function JourneyPage() {
  return (
    <Suspense>
      <JourneyView />
    </Suspense>
  )
}
