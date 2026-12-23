import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { Reveal } from './Reveal'

export function SectionHeading({
  title,
  intro,
  align = 'left',
  className,
  id,
}: {
  title: ReactNode
  intro?: ReactNode
  align?: 'left' | 'center'
  className?: string
  id?: string
}) {
  return (
    <Reveal className={cn('max-w-3xl', align === 'center' && 'mx-auto text-center', className)}>
      <h2 id={id}>{title}</h2>
      {intro && <p className="mt-5 max-w-2xl text-lg text-muted-foreground">{intro}</p>}
    </Reveal>
  )
}
