import { useEffect, useRef, useState } from 'react'
import type { LucideIcon } from 'lucide-react'

/** Counts up to `value` when scrolled into view. `null` = not yet reported, shown as the "[00]" placeholder. */
export function Counter({ value, label, suffix = '', icon: Icon }: { value: number | null; label: string; suffix?: string; icon?: LucideIcon }) {
  const ref = useRef<HTMLDivElement>(null)
  const [shown, setShown] = useState(value ?? 0)

  useEffect(() => {
    if (value === null) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return setShown(value)
    let raf = 0
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      const start = performance.now()
      const tick = (now: number) => {
        const t = Math.min((now - start) / 1600, 1)
        setShown(Math.round(value * (1 - (1 - t) ** 3))) // ease-out cubic
        if (t < 1) raf = requestAnimationFrame(tick)
      }
      setShown(0)
      raf = requestAnimationFrame(tick)
    })
    io.observe(ref.current!)
    return () => (io.disconnect(), cancelAnimationFrame(raf))
  }, [value])

  return (
    <div ref={ref} className="border-t border-white/20 pt-6">
      {Icon && (
        <span className="mb-5 inline-flex size-12 items-center justify-center rounded-full bg-white/10 text-accent-soft">
          <Icon className="size-6" aria-hidden />
        </span>
      )}
      <p className="font-display text-5xl font-semibold tracking-tight md:text-6xl" aria-hidden={value !== null}>
        {value === null ? <span className="text-white/80">[00]</span> : shown.toLocaleString('en-US') + suffix}
      </p>
      {value !== null && <span className="sr-only">{value.toLocaleString('en-US') + suffix}</span>}
      <p className="mt-3 text-base text-white">{label}</p>
    </div>
  )
}
