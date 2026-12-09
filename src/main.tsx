import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import './index.css'
import { routes } from './routes'

declare global {
  interface Window {
    __wsReady?: boolean
  }
}

const router = createBrowserRouter(routes)
const app = (
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>
)
const root = document.getElementById('root')!

// Prerendered pages: drop the static head tags (React re-renders them) and hydrate the existing HTML.
document.querySelectorAll('head [data-ssr]').forEach((el) => el.remove())
// Only hydrate when the HTML was rendered for this URL; hosts with an "all routes -> index.html" fallback
// would otherwise hand us the homepage markup for /about, causing a hydration mismatch. (404.html renders fresh.)
const path = location.pathname.replace(/(.)\/$/, '$1') // "/about/" -> "/about"
if (root.dataset.path === path && !location.search) hydrateRoot(root, app)
else {
  root.replaceChildren()
  createRoot(root).render(app)
}
window.__wsReady = true
