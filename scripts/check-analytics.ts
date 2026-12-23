// Self-check for the analytics visit helpers: `node scripts/check-analytics.ts`
import assert from 'node:assert/strict'
import { deviceType, referrerHost } from '../src/lib/visit.ts'

assert.equal(referrerHost('https://www.google.com/search?q=x', 'www.worldsolution.org'), 'google.com', 'host only, www stripped, no query')
assert.equal(referrerHost('https://worldsolution.org/about', 'www.worldsolution.org'), null, 'own site is not a source')
assert.equal(referrerHost('https://www.worldsolution.org/', 'worldsolution.org'), null, 'own site with www is not a source')
assert.equal(referrerHost('', 'worldsolution.org'), null, 'direct visit')
assert.equal(referrerHost('not a url', 'worldsolution.org'), null, 'garbage referrer ignored')
assert.equal(referrerHost('android-app://com.google.android.gm/', 'worldsolution.org'), 'com.google.android.gm', 'app referrers keep their id')
assert.ok((referrerHost(`https://${'a'.repeat(150)}.com/`, 'x.org') ?? '').length <= 100, 'capped at the column limit')
assert.equal(deviceType(390, true), 'mobile')
assert.equal(deviceType(820, true), 'tablet')
assert.equal(deviceType(820, false), 'desktop', 'small laptop window with a mouse')
assert.equal(deviceType(1440, true), 'desktop', 'large touch screen')
console.log('analytics helpers: all checks passed')
