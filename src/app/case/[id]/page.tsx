import { Suspense } from 'react'
import { notFound } from 'next/navigation'
import { Shell } from '@/components/shell/Shell'
import { CASE_IDS, getCase } from '@/cases/registry'

export function generateStaticParams() {
  return CASE_IDS.map((id) => ({ id }))
}

export default async function CasePage({ params }: PageProps<'/case/[id]'>) {
  const { id } = await params
  if (!getCase(id)) notFound()
  return (
    <Suspense>
      <Shell id={id} />
    </Suspense>
  )
}
