// Build step: writes static HTML for every route into dist/ (run after the client + SSR builds).
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import path from 'node:path'

const dist = path.resolve('dist')
const { render, prerenderPaths } = await import(pathToFileURL(path.resolve('dist-ssr/entry-server.js')).href)
const template = await readFile(path.join(dist, 'index.html'), 'utf8')

// React 19 emits hoistable tags (<title>, <meta>, <link>) as a leading run; move them into <head>.
const HEAD_RUN = /^(?:<(?:link|meta)\b[^>]*>|<title>[\s\S]*?<\/title>)+/

async function write(url, ...files) {
  const html = await render(url)
  const head = (html.match(HEAD_RUN)?.[0] ?? '').replace(/<(link|meta|title)\b/g, '<$1 data-ssr')
  const body = html.slice(head.replace(/ data-ssr/g, '').length)
  if (!head.includes('<title')) throw new Error(`No <title> rendered for ${url}`)
  // A self-hosted share image must exist (e.g. a new photo without its -share.jpg), or WhatsApp previews lose the photo.
  const ownImage = head.match(/og:image" content="https:\/\/www\.worldsolution\.org(\/[^"]+)"/)?.[1]
  if (ownImage && !existsSync(path.join(dist, ownImage))) throw new Error(`Share image ${ownImage} for ${url} is missing: run scripts/optimize-images.mjs`)
  const page = template.replace('</head>', `${head}\n  </head>`).replace('<div id="root"></div>', `<div id="root" data-path="${url}">${body}</div>`)
  for (const file of files) {
    const out = path.join(dist, file)
    await mkdir(path.dirname(out), { recursive: true })
    await writeFile(out, page)
  }
  console.log(`prerendered ${url} -> ${files.join(', ')} (${(page.length / 1024).toFixed(1)} KB)`)
}

// Both forms so /about resolves on hosts that use folders (about/index.html) or extensions (about.html).
for (const url of prerenderPaths) await (url === '/' ? write(url, 'index.html') : write(url, `${url.slice(1)}/index.html`, `${url.slice(1)}.html`))
await write('/404', '404.html') // served by most static hosts for unknown URLs

// /admin is client-only (login, live data): an empty shell that loads the app, kept out of search results.
await mkdir(path.join(dist, 'admin'), { recursive: true })
const adminShell = template.replace('</head>', '<title>Admin · WorldSolution</title><meta name="robots" content="noindex, nofollow" />\n  </head>')
for (const f of ['admin/index.html', 'admin.html']) await writeFile(path.join(dist, f), adminShell)

// Sitemap from the same list, so a program added in the admin is listed after the next publish.
const SITE = 'https://www.worldsolution.org'
const urls = prerenderPaths.map((u) => `  <url><loc>${SITE}${u === '/' ? '/' : u}</loc></url>`).join('\n')
await writeFile(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`)
console.log(`wrote admin shell and sitemap.xml (${prerenderPaths.length} urls)`)
await rm('dist-ssr', { recursive: true, force: true })
