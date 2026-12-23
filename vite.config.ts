import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv, type Plugin } from 'vite'

/**
 * `virtual:site-content`: the content the admin saved in Supabase (site_content table), fetched once per build
 * and baked into the pages. Publishing from /admin triggers a rebuild, so visitors never wait on the database.
 */
// The client build and the SSR (prerender) build must bake the same content, or the prerendered HTML
// and the browser bundle disagree (hydration errors). The client build fetches and caches; the SSR build reuses it.
const CACHE = path.resolve(__dirname, 'node_modules/.cache/site-content.json')

async function fetchSaved(env: Record<string, string>, warn: (m: string) => void): Promise<Record<string, unknown>> {
  const url = env.VITE_SUPABASE_URL
  const key = env.VITE_SUPABASE_PUBLISHABLE_KEY
  if (!url || !key) {
    // On Vercel this would publish placeholders over the admin's saved content, so stop the deploy instead.
    if (env.VERCEL) throw new Error('Supabase env vars missing on Vercel: set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY.')
    return warn('Supabase env vars missing: building with default content.'), {}
  }
  const res = await fetch(`${url}/rest/v1/site_content?select=key,value`, { headers: { apikey: key } })
  const body: unknown = await res.json()
  if (!res.ok) {
    const err = body as { code?: string; message?: string }
    // Table not created yet: nothing has been saved, so defaults are correct.
    if (err.code === 'PGRST205') return warn('site_content table not found: building with default content.'), {}
    throw new Error(err.message ?? `HTTP ${res.status}`)
  }
  return Object.fromEntries((body as { key: string; value: unknown }[]).map((r) => [r.key, r.value]))
}

function siteContent(env: Record<string, string>): Plugin {
  const id = 'virtual:site-content'
  let saved: Record<string, unknown> = {}
  let ssrBuild = false
  return {
    name: 'site-content',
    configResolved(config) {
      ssrBuild = !!config.build.ssr && config.command === 'build'
    },
    async buildStart() {
      if (ssrBuild) {
        try {
          saved = JSON.parse(readFileSync(CACHE, 'utf8'))
          return
        } catch {
          // no snapshot (SSR build run on its own): fetch below
        }
      }
      try {
        saved = await fetchSaved(env, (m) => this.warn(m))
      } catch (e) {
        // Never ship defaults over real content because Supabase was unreachable during a deploy.
        if (this.meta.watchMode) return this.warn(`Could not load site content (${e}); using defaults.`)
        this.error(`Could not load site content from Supabase: ${e}`)
      }
      // Every client build rewrites the snapshot (even when it is empty), so the SSR build never reuses an old one.
      if (!this.meta.watchMode && !ssrBuild) {
        mkdirSync(path.dirname(CACHE), { recursive: true })
        writeFileSync(CACHE, JSON.stringify(saved))
      }
    },
    resolveId: (s) => (s === id ? '\0' + id : undefined),
    load: (s) => (s === '\0' + id ? `export default ${JSON.stringify(saved)}` : undefined),
  }
}

// Libraries that change only on upgrades get their own files, so a Publish (which rebuilds the app code
// and content) doesn't make visitors download React again. Only modules every page loads belong here.
const vendorChunks: [string, RegExp][] = [
  ['react', /[\\/]node_modules[\\/](react|react-dom|scheduler|react-router|react-router-dom|cookie|set-cookie-parser)[\\/]/],
  ['ui', /[\\/]node_modules[\\/](@radix-ui|@floating-ui|react-remove-scroll[^\\/]*|aria-hidden|use-sidecar|use-callback-ref|react-style-singleton|get-nonce|tailwind-merge|clsx)[\\/]/],
]

export default defineConfig(({ mode, isSsrBuild }) => ({
  plugins: [react(), tailwindcss(), siteContent(loadEnv(mode, process.cwd(), ''))],
  resolve: { alias: { '@': path.resolve(__dirname, './src') } },
  build: {
    rollupOptions: {
      output: isSsrBuild ? {} : { manualChunks: (id: string) => vendorChunks.find(([, re]) => re.test(id))?.[0] },
    },
  },
}))
