import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Toaster } from '@/components/ui/sonner'
import { trackPageView } from '@/lib/analytics'
import { Footer } from './Footer'
import { Header } from './Header'

/** Scroll to #hash targets (e.g. /get-involved#donate) or to the top on navigation. */
function ScrollManager() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    const id = decodeURIComponent(hash.slice(1))
    if (!id || !document.getElementById(id)) window.scrollTo(0, 0)
    if (!id) return
    // The target may be in a lazy-loaded page, and content-visibility sections above it change height
    // as they render, so keep re-aligning for ~1s (60 frames) unless the visitor starts scrolling.
    let raf = 0
    let frames = 0
    const tick = () => {
      document.getElementById(id)?.scrollIntoView()
      if (++frames < 60) raf = requestAnimationFrame(tick)
    }
    const stop = () => cancelAnimationFrame(raf)
    const events = ['wheel', 'touchstart', 'keydown'] as const
    events.forEach((e) => addEventListener(e, stop, { once: true, passive: true }))
    tick()
    return () => {
      stop()
      events.forEach((e) => removeEventListener(e, stop))
    }
  }, [pathname, hash])
  return null
}

/** One anonymous page view per route change (see src/lib/analytics.ts); hash changes on the same page don't count. */
function PageViewTracker() {
  const { pathname } = useLocation()
  useEffect(() => trackPageView(pathname), [pathname])
  return null
}

export function Layout() {
  return (
    <>
      <a
        href="#main"
        className="sr-only z-[100] rounded-full bg-accent px-5 py-3 font-semibold text-ink focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <ScrollManager />
      <PageViewTracker />
      <Header />
      <main id="main" tabIndex={-1} className="outline-none">
        <Outlet />
      </main>
      <Footer />
      <Toaster position="bottom-center" richColors closeButton />
    </>
  )
}
