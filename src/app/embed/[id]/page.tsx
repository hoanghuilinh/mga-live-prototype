import { Suspense } from 'react'
import { notFound } from 'next/navigation'
import { EmbedPhone } from '@/components/shell/EmbedPhone'
import { CASE_IDS, getCase } from '@/cases/registry'

export function generateStaticParams() {
  return CASE_IDS.filter((id) => !getCase(id)?.doc).map((id) => ({ id }))
}

/** Chỉ điện thoại, không thanh bên, thanh công cụ (body.embed của v2.29): dùng trong F4 và trang so sánh. */
export default async function EmbedPage({ params }: PageProps<'/embed/[id]'>) {
  const { id } = await params
  const c = getCase(id)
  if (!c || c.doc) notFound()
  return (
    <Suspense>
      <EmbedPhone id={id} />
    </Suspense>
  )
}
