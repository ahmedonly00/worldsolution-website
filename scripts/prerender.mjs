// Build step: writes static HTML for every route into dist/ (run after the client + SSR builds).
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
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
await rm('dist-ssr', { recursive: true, force: true })
