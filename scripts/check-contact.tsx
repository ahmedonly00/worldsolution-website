// Self-check for contact links (run: npx tsx scripts/check-contact.tsx).
import assert from 'node:assert/strict'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

// tsx compiles JSX in classic mode outside the app build, so React must be global before the component loads.
Object.assign(globalThis, { React })
const { ContactValue, phoneNumbers, telHref } = await import('../src/components/site/ContactValue.tsx')
const r = (kind: 'email' | 'phone', v: string) => renderToStaticMarkup(React.createElement(ContactValue, { kind, value: v }))

assert.deepEqual(phoneNumbers('[+000 000 000 000]'), [], 'placeholder phone -> no Call button')
assert.deepEqual(phoneNumbers(''), [])
assert.deepEqual(phoneNumbers('+252 61 223 7572 / +1 317 793 8730'), ['+252 61 223 7572', '+1 317 793 8730'])
assert.equal(telHref('+1 (317) 793-8730'), 'tel:+13177938730')
assert.ok(!r('email', '[email@worldsolution.org]').includes('<a'), 'placeholder email stays text')
assert.ok(!r('phone', '[+000 000 000 000]').includes('<a'), 'placeholder phone stays text')
assert.equal((r('email', 'info@worldsolution.org / abdiraghe@worldsolution.org').match(/href="mailto:/g) || []).length, 2)
assert.equal((r('email', 'a@b.org / a@b.org').match(/<a /g) || []).length, 2, 'duplicates render')
assert.ok(!r('email', 'info@x.org / not an email').includes('<a'), 'mixed invalid -> plain text')
assert.ok(!r('email', 'javascript:alert(1)@x.org').includes('href="javascript'), 'never a javascript: href')
assert.equal(r('phone', ''), '')
// Labelled values: "Label: value" shows the label and links only the value.
const { whatsappHref } = await import('../src/components/site/ContactValue.tsx')
assert.deepEqual(phoneNumbers('Somalia office: +252 61 223 7572 / United States: +1 317 793 8730'), ['+252 61 223 7572', '+1 317 793 8730'], 'labels stripped')
const labelled = r('email', 'General enquiries: info@worldsolution.org / President: abdiraghe@worldsolution.org')
assert.equal((labelled.match(/href="mailto:(info|abdiraghe)@worldsolution\.org"/g) || []).length, 2, 'labelled emails link to the address only')
assert.ok(labelled.includes('President') && !labelled.includes('mailto:President'), 'label shown as text')
assert.ok(!r('email', 'Note: not an email').includes('<a'), 'labelled non-email stays text')
assert.equal(whatsappHref('+1 317 793 8730'), 'https://wa.me/13177938730')
assert.equal(whatsappHref('[+000]'), '', 'placeholder -> no WhatsApp link')
// Office hours: days, then a time range kept on one line.
const { Hours } = await import('../src/components/site/ContactValue.tsx')
const h = (v: string) => renderToStaticMarkup(React.createElement(Hours, { value: v }))
assert.equal(h('Mon–Fri, 9:00 am – 5:00 pm'), '<span class="block">Mon–Fri</span><span class="block whitespace-nowrap">9:00 am – 5:00 pm</span>')
assert.ok(h('Mon, Wed, Fri, 9:00 am – 5:00 pm').startsWith('<span class="block">Mon, Wed, Fri</span>'), 'days stay together')
assert.equal(h('By appointment'), 'By appointment', 'no comma -> plain text')
assert.ok(!h('Mon–Fri, 9:00 am – 5:00 pm and Saturday mornings by appointment').includes('nowrap'), 'long tail may wrap')
console.log('contact links: all checks passed')
