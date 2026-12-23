import { cn } from '@/lib/utils'

/** Globe-and-leaf mark. Same drawing as public/favicon.svg. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={cn('size-8', className)}>
      <circle cx="15" cy="15" r="12" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M3 15h24M15 3c-3.6 3.4-5.2 7.4-5.2 12s1.6 8.6 5.2 12M15 3c3.6 3.4 5.2 7.4 5.2 12" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M18 30c.2-7.4 4.4-12 12.6-12.8C30 24.8 25.6 29.4 18 30Z" fill="#E9A23B" />
      <path d="M19.5 28.6c2.6-3.2 5.6-5.6 9-7.4" fill="none" stroke="#14532D" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  )
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2 sm:gap-2.5', className)}>
      <LogoMark className="size-6 min-[360px]:size-7 sm:size-8" />
      <span className="font-serif text-[1.05rem] font-semibold min-[360px]:text-[1.2rem] sm:text-[1.45rem] tracking-tight">WorldSolution</span>
    </span>
  )
}
