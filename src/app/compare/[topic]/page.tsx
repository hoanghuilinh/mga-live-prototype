import { Suspense } from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ComparePage } from '@/components/compare/ComparePage'
import { COMPARE } from '@/data/compare'

export const metadata: Metadata = { title: '比較 · MGA Live' }

export function generateStaticParams() {
  return Object.keys(COMPARE).map((topic) => ({ topic }))
}

/** Trang so sánh phương án: mỗi phương án là một điện thoại chạy thật (iframe /embed/<case>?opt=), đặt cạnh bản hiện tại. */
export default async function Compare({ params }: PageProps<'/compare/[topic]'>) {
  const { topic } = await params
  if (!COMPARE[topic]) notFound()
  return (
    <Suspense>
      <ComparePage topic={topic} />
    </Suspense>
  )
}
