import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'

// One observer for every Reveal on the page.
let observer: IntersectionObserver | undefined
const getObserver = () =>
  (observer ??= new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (!e.isIntersecting) return
        e.target.classList.add('is-visible')
        observer!.unobserve(e.target)
      }),
    { rootMargin: '0px 0px -60px 0px' },
  ))

/**
 * Fade-up on scroll. Content is visible in prerendered HTML; it is only hidden once
 * index.html's inline script adds `reveal-on` (JS available, motion allowed). See index.css.
 */
// Motion is opt-in (`animate`): fading every block in reads as a template, so only a few places use it. `delay` applies only then.
export function Reveal({ children, delay = 0, className, animate }: { children: ReactNode; delay?: number; className?: string; animate?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!animate) return
    const el = ref.current!
    getObserver().observe(el)
    return () => getObserver().unobserve(el)
  }, [animate])
  if (!animate) return <div className={className}>{children}</div>
  return (
    <div ref={ref} data-reveal className={className} style={delay ? ({ '--reveal-delay': `${delay}s` } as CSSProperties) : undefined}>
      {children}
    </div>
  )
}
