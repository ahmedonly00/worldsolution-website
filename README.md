# WorldSolution website

React 19 + Vite + Tailwind v4 + shadcn/ui (Radix). React Router, react-hook-form + zod. Every page is prerendered to static HTML at build time and hydrated in the browser.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # client build + SSR build + scripts/prerender.mjs -> static HTML per route in dist/
node scripts/check-schemas.ts   # form-validation self-check
```

## Where things live
- `src/content/site.ts` — contact details, socials, principles, audiences, domain
- `src/content/programs.ts` — all five program pages' copy (one template: `src/pages/ProgramPage.tsx`)
- `src/content/images.ts` — every photo + alt text (Unsplash placeholders marked `TODO`)
- `scripts/optimize-images.mjs` — crops/resizes originals from `../images` into `public/images` (WebP 800/1600)

## Forms → Lovable Cloud (Supabase)
1. Run `supabase/migrations/20261209000000_form_submissions.sql` (creates 6 insert-only tables with RLS).
2. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` (see `.env.example`; Lovable sets these automatically).
Without them, `npm run dev` logs submissions to the console; production builds show an error toast instead of pretending to save.

## Windows note
`package.json` overrides `rollup` with `@rollup/wasm-node` because Windows Smart App Control blocks Rollup's native binary on this machine. Safe to remove on other machines/CI.

## How pages are built
- `src/routes.tsx` — the route table (shared by browser and build-time renderer) and `prerenderPaths`.
- `src/entry-server.tsx` + `scripts/prerender.mjs` — render each route with React 19 `prerender`, move its <title>/<meta>/OG tags into <head>, write `dist/<route>/index.html` (+ `<route>.html`) and `dist/404.html`.
- `src/main.tsx` — hydrates when the HTML matches the URL, otherwise renders fresh (safe on hosts that rewrite every route to index.html).
- Adding a page: add it to `routes` and `prerenderPaths`, and to `public/sitemap.xml`.

## Fonts & motion
- Fraunces + Inter are self-hosted variable fonts (Latin subset) in `public/fonts`, preloaded in index.html. Both are SIL Open Font License.
- Scroll fade-ups use a tiny IntersectionObserver (`components/site/Reveal.tsx`) + CSS instead of framer-motion (~93 KB lighter, works with prerendered HTML, honours prefers-reduced-motion).
