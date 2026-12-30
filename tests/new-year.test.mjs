import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isNewYearEnabled } from '../src/utils/newYear.ts';

test('automatic mode includes Dec 20 through Jan 14 across the year boundary', () => {
  for (const [ date, expected ] of [
    [ new Date(2026, 11, 19, 23, 59), false ],
    [ new Date(2026, 11, 20), true ],
    [ new Date(2026, 11, 31), true ],
    [ new Date(2027, 0, 1), true ],
    [ new Date(2027, 0, 14, 23, 59), true ],
    [ new Date(2027, 0, 15), false ],
    [ new Date(2027, 6, 1), false ],
  ]) {
    assert.equal(isNewYearEnabled(date), expected);
  }
});

test('explicit configuration takes precedence over the date', () => {
  assert.equal(isNewYearEnabled(new Date(2026, 6, 1), 'true'), true);
  assert.equal(isNewYearEnabled(new Date(2026, 11, 25), 'false'), false);
  assert.equal(isNewYearEnabled(new Date(2026, 11, 25), 'auto'), true);
});
