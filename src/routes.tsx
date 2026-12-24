import { lazy, Suspense, type ComponentType, type ReactNode } from 'react'
import type { RouteObject } from 'react-router-dom'
import { Layout } from '@/components/site/Layout'
import Home from '@/pages/Home'
import { programs } from '@/content/programs'

/**
 * Each Publish deploys new file names, so a tab opened before it can't fetch the old page code.
 * Reload once to get the current version (the URL is already the new page); the flag stops a reload loop.
 */
const page$ = <T extends { default: ComponentType }>(load: () => Promise<T>) =>
  lazy(() =>
    load().then(
      (m) => (typeof sessionStorage !== 'undefined' && sessionStorage.removeItem('ws-chunk-reload'), m), // no sessionStorage during prerender
      (err) => {
        if (sessionStorage.getItem('ws-chunk-reload')) throw err
        sessionStorage.setItem('ws-chunk-reload', '1')
        location.reload()
        return new Promise<T>(() => {}) // keep the fallback on screen while the page reloads
      },
    ),
  )

// Home is eager (most landings); other pages load on demand.
const ProgramPage = page$(() => import('@/pages/ProgramPage'))
const About = page$(() => import('@/pages/About'))
const GetInvolved = page$(() => import('@/pages/GetInvolved'))
const GetSupport = page$(() => import('@/pages/GetSupport'))
const Contact = page$(() => import('@/pages/Contact'))
const Privacy = page$(() => import('@/pages/Privacy'))
const NotFound = page$(() => import('@/pages/NotFound'))
const Admin = page$(() => import('@/admin/AdminApp'))

const page = (el: ReactNode) => <Suspense fallback={<div className="min-h-[100svh] bg-charcoal" />}>{el}</Suspense>

export const routes: RouteObject[] = [
  // Admin has its own layout and is never prerendered (see scripts/prerender.mjs).
  { path: '/admin', element: <Suspense fallback={null}><Admin /></Suspense> },
  {
    element: <Layout />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/work/:slug', element: page(<ProgramPage />) },
      { path: '/about', element: page(<About />) },
      { path: '/get-involved', element: page(<GetInvolved />) },
      { path: '/get-support', element: page(<GetSupport />) },
      { path: '/contact', element: page(<Contact />) },
      { path: '/privacy', element: page(<Privacy />) },
      { path: '*', element: page(<NotFound />) },
    ],
  },
]

/** Every URL written to static HTML at build time (also the sitemap list). */
export const prerenderPaths = ['/', '/about', ...programs.map((p) => `/work/${p.slug}`), '/get-involved', '/get-support', '/contact', '/privacy']
