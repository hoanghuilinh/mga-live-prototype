'use client'
// Nút tròn trên video và màn live tối (v2.08, docs/01 3c.5): đen 40%, blur 16, viền trắng 22%, icon trắng 20, 44 × 44.
import type { ComponentProps } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export const GLASS =
  'border-white/22 bg-black/40 text-white backdrop-blur-[16px] hover:bg-black/55 hover:text-white dark:bg-black/40 dark:hover:bg-black/55 [&_svg]:size-5!'

export function GlassButton({ className, ...p }: ComponentProps<typeof Button>) {
  return <Button variant="outline" size="icon" className={cn('rounded-full', GLASS, className)} {...p} />
}
