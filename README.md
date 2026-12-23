# WorldSolution website

React 19 + Vite + Tailwind v4 + shadcn/ui (Radix). React Router, react-hook-form + zod. Every page is prerendered to static HTML at build time and hydrated in the browser.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # client build + SSR build + scripts/prerender.mjs -> static HTML per route in dist/
node scripts/check-schemas.ts   # form-validation self-check
node scripts/check-content.ts   # content-merge self-check
```

## Where things live
- `src/content/defaults.ts` — every editable text, photo and number on the site (the values before any admin edit)
- `src/content/index.ts` — merges what the admin saved in Supabase over those defaults (`merge.ts`, type-checked per field)
- `src/content/programs.ts` / `site.ts` — derived views (program colour themes, icons, domain)
- `src/content/images.ts` — default photos + alt text (Unsplash placeholders marked `TODO`)
- `src/admin/` — the `/admin` app: sign-in, content editor, uploads, form submissions, Publish
- `scripts/optimize-images.mjs` — crops/resizes originals from `../images` into `public/images` (WebP 800/1600)

## Forms → Lovable Cloud (Supabase)
1. Run `supabase/migrations/20261209000000_form_submissions.sql` (creates 6 insert-only tables with RLS).
2. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` (see `.env.example`; Lovable sets these automatically).
Without them, `npm run dev` logs submissions to the console; production builds show an error toast instead of pretending to save.

## Admin (`/admin`) and publishing
Content lives in Supabase (`site_content`, one JSON document per section). Each build reads it
(`virtual:site-content` in `vite.config.ts`) and bakes it into the static pages, so the live site never waits on the
database. **Publish** in the admin calls the host's deploy hook, which rebuilds the site in ~2 minutes.
If Supabase is configured but unreachable, the build fails on purpose rather than shipping default content.

One-time setup (Supabase dashboard → SQL Editor unless noted):
1. Run, in this order:
   - `supabase/migrations/20261223000000_admin_cms.sql` (admins, content, media bucket, admin read access to submissions, publishing)
   - `supabase/migrations/20261223000100_publish_lock.sql` (two Publish clicks at once start only one rebuild)
   - `supabase/migrations/20261223000200_analytics.sql` (anonymous, cookie-free page views for the admin Analytics page; no IPs or user agents stored)
   - `supabase/migrations/20261224000000_analytics_limits.sql` (caps analytics rows so spam can't fill the database)
   - `supabase/migrations/20261224000100_form_limits.sql` (each form takes at most 30 submissions an hour and 200 a day)
   - `supabase/migrations/20261224000200_submission_read.sql` (read/unread for submissions; run it before deploying the admin that uses it)
2. Authentication → Sign In / Providers: turn **off** "Allow new users to sign up".
3. Authentication → URL Configuration: Site URL `https://www.worldsolution.org`; add `https://www.worldsolution.org/admin` and `http://localhost:4173/admin` to Redirect URLs.
4. Add an admin: Authentication → Users → **Add user** (email + password, auto-confirm), then
   `insert into public.admins (user_id) select id from auth.users where email = 'person@example.org';`
   Remove one: `delete from public.admins where user_id = (select id from auth.users where email = '...');`
5. After the first Vercel deploy: Vercel → Project → Settings → Git → **Deploy Hooks** → create one for `main`, then
   `insert into private.config (key, value) values ('deploy_hook_url', '<hook url>') on conflict (key) do update set value = excluded.value;`

## Windows note
`package.json` overrides `rollup` with `@rollup/wasm-node` because Windows Smart App Control blocks Rollup's native binary on this machine. Safe to remove on other machines/CI.

## How pages are built
- `src/routes.tsx` — the route table (shared by browser and build-time renderer) and `prerenderPaths`.
- `src/entry-server.tsx` + `scripts/prerender.mjs` — render each route with React 19 `prerender`, move its <title>/<meta>/OG tags into <head>, write `dist/<route>/index.html` (+ `<route>.html`) and `dist/404.html`.
- `src/main.tsx` — hydrates when the HTML matches the URL, otherwise renders fresh (safe on hosts that rewrite every route to index.html).
- Adding a page: add it to `routes` and `prerenderPaths` (the sitemap is generated from `prerenderPaths`). Program pages come from content automatically.

## Fonts & motion
- Fraunces + Inter are self-hosted variable fonts (Latin subset) in `public/fonts`, preloaded in index.html. Both are SIL Open Font License.
- Scroll fade-ups use a tiny IntersectionObserver (`components/site/Reveal.tsx`) + CSS instead of framer-motion (~93 KB lighter, works with prerendered HTML, honours prefers-reduced-motion).
