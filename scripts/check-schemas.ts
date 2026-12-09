// Self-check for form validation: `node scripts/check-schemas.ts`
import assert from 'node:assert/strict'
import { donationSchema, volunteerSchema, supportSchema } from '../src/lib/schemas.ts'

const base = { frequency: 'monthly', preset: null, custom: '', designation: 'most-needed', name: 'Test Donor', email: 'a@b.co' }
assert.equal(donationSchema.safeParse(base).success, false, 'needs an amount')
assert.equal(donationSchema.safeParse({ ...base, preset: 1 }).success, true, 'preset amount ok')
assert.equal(donationSchema.safeParse({ ...base, custom: '25' }).success, true, 'custom amount ok')
assert.equal(donationSchema.safeParse({ ...base, custom: '0.5' }).success, false, 'custom below 1 rejected')
assert.equal(donationSchema.safeParse({ ...base, custom: '-5' }).success, false, 'negative rejected')
assert.equal(donationSchema.safeParse({ ...base, custom: '10', email: 'nope' }).success, false, 'bad email rejected')
const vol = { name: 'Al', email: 'a@b.co', phone: '', skills: ['Teaching'], availability: 'Weekends', message: '' }
assert.equal(volunteerSchema.safeParse(vol).success, true, 'volunteer ok with empty phone')
assert.equal(volunteerSchema.safeParse({ ...vol, skills: [] }).success, false, 'skills required')
assert.equal(volunteerSchema.safeParse({ ...vol, phone: 'abc' }).success, false, 'bad phone rejected')
assert.equal(supportSchema.safeParse({ name: 'Al', contact: '0788 000', location: 'Kigali', need: 'health', message: 'I need help' }).success, true)
console.log('schemas: all checks passed')
