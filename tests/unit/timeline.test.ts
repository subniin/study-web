import { test } from 'node:test';
import assert from 'node:assert/strict';
import { keyframes } from '../../src/lib/timeline.ts';

test('keyframes hold between steps and close the loop', () => {
  const k = keyframes('opacity', '0', [[100, 100, '1'], [800, 100, '0']], 1000);
  assert.deepEqual(k.map((f) => [f.offset, f.opacity]), [[0, '0'], [0.1, '0'], [0.2, '1'], [0.8, '1'], [0.9, '0'], [1, '0']]);
});

test('keyframes reject overlap and an open loop', () => {
  assert.throws(() => keyframes('opacity', '0', [[0, 200, '1'], [100, 100, '0']], 1000), /out of order/);
  assert.throws(() => keyframes('opacity', '0', [[0, 200, '1']], 1000), /close its loop/);
});
