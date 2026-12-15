import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { cn } from '@/lib/utils'

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' })

export const metadata: Metadata = {
  title: 'MGA Live prototype',
  description: 'MGA Live multi-host prototype',
  robots: { index: false, follow: false },
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="ja" className={cn('h-full antialiased font-sans', inter.variable)}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  )
}
