import { canTransition, STATUSES } from '../utils/booking.status.js';

const cases = [
  ['pending', 'accepted', 'provider', true],
  ['pending', 'accepted', 'customer', false],
  ['pending', 'cancelled', 'customer', true],
  ['accepted', 'cancelled', 'customer', false],
  ['accepted', 'in_progress', 'provider', true],
  ['in_progress', 'completed', 'provider', true],
  ['completed', 'confirmed', 'customer', true],
  ['completed', 'confirmed', 'provider', false],
  ['confirmed', 'pending', 'customer', false],
  ['pending', 'completed', 'provider', false],
];

let failed = 0;
cases.forEach(([from, to, actor, expected]) => {
  const got = canTransition(from, to, actor);
  if (got !== expected) failed += 1;
  console.log(`${got === expected ? 'PASS' : 'FAIL'}  ${actor}: ${from} -> ${to} should be ${expected ? 'allowed' : 'blocked'}`);
});
console.log(`${STATUSES.length} statuses, ${failed} failed`);
process.exit(failed ? 1 : 0);