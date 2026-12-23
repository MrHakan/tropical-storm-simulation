import assert from 'node:assert/strict';

export const near = (got, want, tolerance, what = '') =>
  assert.ok(Math.abs(got - want) <= tolerance, `${what}: expected ${want} within ${tolerance}, got ${got}`);
