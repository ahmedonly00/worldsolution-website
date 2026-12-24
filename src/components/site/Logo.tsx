import { cn } from '@/lib/utils'

// shortcut: the mark is cut from WorldSolution's JPEG logo (public/brand/ws-mark.png); swap in the designer's SVG when there is one.
/** The "WS + globe" monogram from WorldSolution's logo. */
export function LogoMark({ className }: { className?: string }) {
  return <img src="/brand/ws-mark.png" alt="" width={257} height={96} className={cn('h-8 w-auto', className)} />
}

/**
 * Monogram + name, as in the logo: "World" in navy, "Solution" in green.
 * `onDark`: on photos and the dark footer the navy monogram would vanish, so it sits on a white tile and the name turns white/lime.
 */
export function Wordmark({ className, onDark = false }: { className?: string; onDark?: boolean }) {
  return (
    <span className={cn('inline-flex items-center gap-2 sm:gap-2.5', className)}>
      <span className={cn('inline-flex shrink-0', onDark && 'rounded-md bg-white px-1 py-0.5 shadow-sm sm:rounded-lg sm:px-1.5 sm:py-1')}>
        <LogoMark className="h-6 sm:h-8" />
      </span>
      {/* Below 375px only the monogram fits beside the Donate button; the link's aria-label still names it. */}
      <span className="font-logo hidden text-[0.95rem] font-extrabold tracking-tight min-[375px]:inline sm:text-[1.4rem]">
        <span className={onDark ? 'text-white' : 'text-brand-navy'}>World</span>
        <span className={onDark ? 'text-brand-lime' : 'text-brand-green'}>Solution</span>
      </span>
    </span>
  )
}
