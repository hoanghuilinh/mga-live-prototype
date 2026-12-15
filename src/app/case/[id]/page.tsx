import Link from 'next/link'
import { notFound } from 'next/navigation'
import { legacyCases, findCase } from '@/cases/legacy-data'
import { cn } from '@/lib/utils'

export function generateStaticParams() {
  return legacyCases.map((c) => ({ id: c.id }))
}

export default async function CasePage({ params }: PageProps<'/case/[id]'>) {
  const { id } = await params
  const current = findCase(id)
  if (!current) notFound()

  return (
    <div className="flex h-screen">
      <nav aria-label="Case" className="w-72 shrink-0 overflow-y-auto border-r bg-muted/30 p-2">
        <ul className="flex flex-col gap-0.5">
          {legacyCases.map((c) => (
            <li key={c.id}>
              <Link
                href={`/case/${c.id}`}
                aria-current={c.id === current.id ? 'page' : undefined}
                className={cn(
                  'flex gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-muted',
                  c.id === current.id && 'bg-primary/10 font-medium text-primary',
                )}
              >
                <span className="w-8 shrink-0 font-mono text-xs leading-5 uppercase text-muted-foreground">{c.id}</span>
                <span>{c.ja_title ?? c.title}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <main className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
        <p className="text-sm text-muted-foreground">MGA Live v3.00</p>
        <h1 className="text-2xl font-semibold" data-testid="case-title">
          {current.id.toUpperCase()} {current.ja_title ?? current.title}
        </h1>
        <p className="max-w-md text-muted-foreground">
          移行中です。この画面は順次 Next.js 版に置き換わります。
        </p>
      </main>
    </div>
  )
}
