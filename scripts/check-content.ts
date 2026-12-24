// Self-check for the content merge (run: node scripts/check-content.ts).
import assert from 'node:assert/strict'
import { merge, safeHref } from '../src/content/merge.ts'
import { clip } from '../src/lib/utils.ts'

const img = { src: '/a.webp', srcSet: '/a-800.webp 800w', alt: 'A', width: 10, height: 5 }
const def = { title: 'Hi', count: null as number | null, on: true, photo: null as object | null, hero: img, list: [{ t: 'x', icon: 'Star' }], tags: ['a'] }

assert.deepEqual(merge(def, undefined), def, 'nothing saved -> defaults')
assert.equal(merge(def, { title: 'New' }).title, 'New', 'saved string wins')
assert.equal(merge(def, { title: 42 }).title, 'Hi', 'wrong type ignored')
assert.equal(merge(def, { count: 7 }).count, 7, 'null default accepts a number')
assert.equal(merge(def, { count: 'x' }).count, null, 'null default rejects a string')
assert.equal(merge({ n: 20 }, { n: null }).n, null, 'cleared number stays cleared (shows placeholder)')
assert.equal(merge({ n: 20 }, { n: 'x' }).n, 20, 'number default rejects a string')
assert.equal(merge(def, { on: 'yes' }).on, true, 'boolean keeps type')
assert.deepEqual(merge(def, { photo: { src: '/p.webp', alt: '' } }).photo, { src: '/p.webp', alt: '' }, 'nullable photo accepts an image')
const up = { src: 'https://x/u.webp', alt: 'U', width: 2000, height: 1000 }
assert.deepEqual(merge(def, { hero: up }).hero, up, 'uploaded photo replaces whole (no stale srcSet)')
assert.deepEqual(merge(def, { hero: { alt: 'only alt' } }).hero, img, 'broken photo ignored')
assert.deepEqual(merge(def, { list: [{ t: 'y' }, { t: 'z', icon: 'Leaf' }] }).list, [{ t: 'y', icon: 'Star' }, { t: 'z', icon: 'Leaf' }], 'array items merged against template')
assert.deepEqual(merge(def, { list: [] }).list, [], 'emptied list stays empty')
assert.deepEqual(merge(def, { tags: 'a' }).tags, ['a'], 'non-array ignored')
assert.ok(!('extra' in merge(def, { extra: 1 })), 'unknown keys dropped')
for (const ok of ['https://a.org/x', 'http://a.org', 'mailto:a@b.org', 'tel:+250788', '/work/x', ' /about ']) assert.equal(safeHref(ok), ok.trim(), `allowed: ${ok}`)
for (const bad of ['javascript:alert(1)', 'JavaScript:x', 'data:text/html,x', '//evil.example', '/\\evil.example', 'evil.example', '', 'vbscript:x']) assert.equal(safeHref(bad), '', `refused: ${bad}`)
// Search descriptions: whole words, at most 158 characters, never ending on "and".
assert.equal(clip('  Short   text '), 'Short text')
const long = 'Helping families with practical skills and modern tools '.repeat(4)
assert.ok(clip(long).length <= 158 && clip(long).endsWith('…') && !/\s(and|with)…$/.test(clip(long)), clip(long))
assert.equal(clip('x'.repeat(200)).length, 158)
console.log('content merge, link safety + descriptions: all checks passed')
