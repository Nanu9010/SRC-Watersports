/** Offline design rehearsal. No database, model, supplier or messaging connection. */
import assert from 'node:assert/strict'
import { calculateTripSummary } from '../src/lib/pricing.ts'

const combo = {
  experienceId: 'demo-combo', title: 'Goa beach combo', quantity: 4,
  priceBasis: 'QUOTE_ONLY', unitPriceInr: null, selectedExtras: []
}
const ride = {
  experienceId: 'demo-jet', title: 'Extra jet ski', quantity: 2,
  priceBasis: 'QUOTE_ONLY', unitPriceInr: null, selectedExtras: []
}
// The recorder and its unique work event are represented by one map entry.
// Each scenario uses an isolated store. Flags simulate outcomes of external checks.
function run(steps) {
  const store = new Map()
  const trace = []
  for (const step of steps) {
    const { key = 'demo-key', session = 'guest', digest = 'review-1' } = step
    let entry = store.get(key)
    if (entry) {
      if (entry.session !== session) { trace.push('DENIED'); continue }
      if (entry.digest !== digest) { trace.push('NEW_INTENT_REQUIRED'); continue }
      trace.push('REUSE_RECEIPT')
    } else {
      trace.push(step.aiOffline ? 'MANUAL_CART' : 'PLAN')
      if (step.closed) { trace.push('CHOOSE_DATE'); continue }
      const summary = calculateTripSummary(step.lines ?? [combo, ride])
      if (step.changed) { trace.push('REVIEW_CHANGE'); continue }
      if (step.dbDown) { trace.push('SAVE_UNVERIFIED'); continue }
      entry = { session, digest, summary, status: 'NEW', task: 'PENDING' }
      store.set(key, entry)
      trace.push('SAVED')
      if (step.lostResponse) { trace.push('DISCONNECTED'); continue }
    }
    // The private worker can run independently of guest navigation.
    if (entry.task === 'PENDING') {
      entry.task = step.aiOffline ? 'TEMPLATE' : 'CHECKLIST'
      trace.push(entry.task)
    }
    trace.push(step.verified && !step.tooLong ? 'ENQUIRY_READY' : 'FALLBACK_READY')
  }
  return { trace, rows: [...store.values()] }
}

const scenarios = [
  ['Mixed trip', [{ verified: true }], ['PLAN', 'SAVED', 'CHECKLIST', 'ENQUIRY_READY']],
  ['Blocked date', [{ closed: true }], ['PLAN', 'CHOOSE_DATE']],
  ['Price changed', [{ changed: true }], ['PLAN', 'REVIEW_CHANGE']],
  ['Unavailable database', [{ dbDown: true }], ['PLAN', 'SAVE_UNVERIFIED']],
  ['Unverified recipient', [{}], ['PLAN', 'SAVED', 'CHECKLIST', 'FALLBACK_READY']],
  ['Long link', [{ verified: true, tooLong: true }], ['PLAN', 'SAVED', 'CHECKLIST', 'FALLBACK_READY']],
  ['AI unavailable', [{ aiOffline: true, verified: true }], ['MANUAL_CART', 'SAVED', 'TEMPLATE', 'ENQUIRY_READY']],
  ['Lost response', [{ lostResponse: true }, { verified: true }],
    ['PLAN', 'SAVED', 'DISCONNECTED', 'REUSE_RECEIPT', 'CHECKLIST', 'ENQUIRY_READY']],
  ['Repeat with changed settings', [{ verified: true }, {}],
    ['PLAN', 'SAVED', 'CHECKLIST', 'ENQUIRY_READY', 'REUSE_RECEIPT', 'FALLBACK_READY']],
  ['Wrong session', [{}, { session: 'other' }],
    ['PLAN', 'SAVED', 'CHECKLIST', 'FALLBACK_READY', 'DENIED']],
  ['Different request', [{}, { digest: 'review-2' }],
    ['PLAN', 'SAVED', 'CHECKLIST', 'FALLBACK_READY', 'NEW_INTENT_REQUIRED']]
]
for (const [name, steps, expected] of scenarios) {
  const { trace, rows } = run(steps)
  assert.deepEqual(trace, expected, name)
  assert.equal(rows.length, Number(expected.includes('SAVED')))
  if (rows.length) {
    assert.equal(rows[0].status, 'NEW')
    assert.notEqual(rows[0].task, 'PENDING')
    assert.deepEqual(rows[0].summary.unpricedItems, [combo.title, ride.title])
    assert.deepEqual(rows[0].summary.items.map(i => i.quantity), [4, 2])
  }
  console.log(name, trace.join(' → '))
}

// Fictional test amounts only. An unapproved starting rate stays out of the sum.
const testLines = [
  { ...combo, priceBasis: 'PER_PERSON', unitPriceInr: 100, discountAmountInr: 15 },
  { ...ride, priceBasis: 'STARTING_FROM', unitPriceInr: 200, approved: false }
].map(line => line.approved === false ? { ...line, priceBasis: 'QUOTE_ONLY', unitPriceInr: null } : line)
const mixed = calculateTripSummary(testLines)
assert.equal(mixed.finalKnownTotalInr, 385)
assert.deepEqual(mixed.unpricedItems, [ride.title])
console.log('Synthetic pricing', mixed.finalKnownTotalInr, 'INR plus one unknown price')

// Simulated future reservation decisions. A timed-out commit needs supplier evidence.
function reserve({ enabled, heldAll, finalRate, clearance, accepted, supplierId }) {
  if (!(enabled && heldAll && finalRate && clearance)) return 'ENQUIRY_ONLY'
  if (!accepted) return 'WAITING_FOR_GUEST'
  return supplierId ? 'CONFIRMED' : 'PENDING_RECONCILIATION'
}
const eligible = { enabled: true, heldAll: true, finalRate: true, clearance: true, accepted: true, supplierId: 'demo' }
for (const flag of ['enabled', 'heldAll', 'finalRate', 'clearance'])
  assert.equal(reserve({ ...eligible, [flag]: false }), 'ENQUIRY_ONLY')
assert.equal(reserve({ ...eligible, accepted: false }), 'WAITING_FOR_GUEST')
assert.equal(reserve({ ...eligible, supplierId: null }), 'PENDING_RECONCILIATION')
assert.equal(reserve(eligible), 'CONFIRMED')
console.log('Reservation eligibility and uncertain commit checks passed')

// Counts from matched synthetic cases, before any staged rollout.
function canStage({ pairs, fewerErrors, extraMisses, protectedFailures }) {
  return pairs >= 100 && fewerErrors / pairs >= 0.05 && extraMisses <= 0 && protectedFailures === 0
}
const improvement = { pairs: 100, fewerErrors: 6, extraMisses: 0, protectedFailures: 0 }
assert.equal(canStage(improvement), true)
for (const regression of [{ pairs: 90 }, { fewerErrors: 4 }, { extraMisses: 1 }, { protectedFailures: 1 }])
  assert.equal(canStage({ ...improvement, ...regression }), false)
console.log('Evaluation threshold and regression checks passed')
