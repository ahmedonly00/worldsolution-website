import { lazy, Suspense, type ReactNode } from 'react'
import type { RouteObject } from 'react-router-dom'
import { Layout } from '@/components/site/Layout'
import Home from '@/pages/Home'

// Home is eager (most landings); other pages load on demand.
const ProgramPage = lazy(() => import('@/pages/ProgramPage'))
const About = lazy(() => import('@/pages/About'))
const GetInvolved = lazy(() => import('@/pages/GetInvolved'))
const GetSupport = lazy(() => import('@/pages/GetSupport'))
const Contact = lazy(() => import('@/pages/Contact'))
const NotFound = lazy(() => import('@/pages/NotFound'))

const page = (el: ReactNode) => <Suspense fallback={<div className="min-h-[100svh] bg-charcoal" />}>{el}</Suspense>

export const routes: RouteObject[] = [
  {
    element: <Layout />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/work/:slug', element: page(<ProgramPage />) },
      { path: '/about', element: page(<About />) },
      { path: '/get-involved', element: page(<GetInvolved />) },
      { path: '/get-support', element: page(<GetSupport />) },
      { path: '/contact', element: page(<Contact />) },
      { path: '*', element: page(<NotFound />) },
    ],
  },
]

/** Every URL written to static HTML at build time (also the sitemap list). */
export const prerenderPaths = [
  '/',
  '/about',
  '/work/humanitarian-relief',
  '/work/youth-empowerment',
  '/work/agriculture-fisheries',
  '/work/health-community-care',
  '/work/education-literacy',
  '/get-involved',
  '/get-support',
  '/contact',
]
