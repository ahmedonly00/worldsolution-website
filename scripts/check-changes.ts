// Self-check for the publish summary diff (run: npx tsx --tsconfig tsconfig.app.json scripts/check-changes.ts).
import assert from 'node:assert/strict'
import { diff } from '../src/admin/changes.ts'

const img = (src: string, alt = 'A') => ({ src, srcSet: '', alt, width: 10, height: 5 })
const live = { email: 'a@x.org', hours: null as string | null, photo: img('/a.webp'), items: [{ title: 'One', text: 'x' }, { title: 'Two', text: 'y' }], on: true }

assert.deepEqual(diff(live, structuredClone(live)), [], 'no edits -> no changes')
assert.deepEqual(diff(live, { ...live, email: 'b@x.org' }), [{ path: ['Email'], before: 'a@x.org', after: 'b@x.org' }])
assert.deepEqual(diff(live, { ...live, hours: '9-5' }), [{ path: ['Hours'], before: 'Not set', after: '9-5' }])
assert.deepEqual(diff(live, { ...live, on: false }), [{ path: ['On'], before: 'Yes', after: 'No' }])
assert.deepEqual(diff(live, { ...live, photo: img('/b.webp') }), [{ path: ['Photo'], before: 'Photo', after: 'New photo' }], 'new photo')
assert.deepEqual(diff(live, { ...live, photo: img('/a.webp', 'B') }), [{ path: ['Photo', 'Description'], before: 'A', after: 'B' }], 'alt text only')
assert.deepEqual(diff(live, { ...live, items: [live.items[0], { title: 'Two', text: 'z' }] }), [{ path: ['Items', 'Two', 'Text'], before: 'y', after: 'z' }], 'nested item named by its title')
assert.deepEqual(diff(live, { ...live, items: [...live.items, { title: 'Three', text: '' }] }), [{ path: ['Items', 'Three'], before: '—', after: 'Added' }])
assert.deepEqual(diff(live, { ...live, items: [live.items[0]] }), [{ path: ['Items', 'Two'], before: 'Removed', after: '—' }])
assert.equal(diff({ t: 'a'.repeat(200) }, { t: 'b'.repeat(200) })[0].after.length, 88, 'long text is shortened')
assert.deepEqual(diff({ seoTitle: 'x' }, { seoTitle: '' }), [{ path: ['Google title'], before: 'x', after: 'Empty' }], 'editor labels used')
console.log('publish summary diff: all checks passed')
