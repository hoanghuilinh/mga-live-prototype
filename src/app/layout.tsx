import type { Metadata } from 'next'
import { Inter, Noto_Sans_JP } from 'next/font/google'
import './globals.css'
import { TooltipProvider } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const notoJp = Noto_Sans_JP({ subsets: ['latin'], variable: '--font-noto-jp', preload: false })

export const metadata: Metadata = {
  title: 'MGA Live prototype',
  description: 'MGA Live multi-host prototype',
  robots: { index: false, follow: false },
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="ja" className={cn('h-full antialiased font-sans', inter.variable, notoJp.variable)}>
      <body className="min-h-full">
        <TooltipProvider>{children}</TooltipProvider>
      </body>
    </html>
  )
}
