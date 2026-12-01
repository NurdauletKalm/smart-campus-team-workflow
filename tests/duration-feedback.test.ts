// Issue #2: regression tests for the duration feedback changed in Issue #1.
// Extended after review on PR #3 (human comments + confirmed AI findings S2, T1, T2, T3).
import { describe, expect, it } from 'vitest';
import { checkRoom } from '../src/lib/checker';
import { BOOKINGS, NOW } from '../src/data/fixtures';

const run = (startTime: string, duration: string, blocked = false) =>
  checkRoom({ startTime, duration }, { now: NOW, blocked, bookings: BOOKINGS });
const OVER = (n: string) => `Duration is ${n} minutes, but the maximum is 120 minutes. Choose 120 minutes or less.`;
const GENERIC = 'Duration must be a whole number of minutes from 1 to 120.';

describe('duration feedback (Issue #1 / #2)', () => {
  it('121 minutes -> Unavailable INVALID_DURATION, message names 121 and the 120-minute maximum', () => {
    const d = run('11:30', '121');
    expect(d.available).toBe(false);
    expect(d.reason).toBe('INVALID_DURATION');
    expect(d.message).toBe(OVER('121'));
  });

  // AI review T2: exact messages for the boundary above the maximum and for normalised input.
  it.each([
    ['122', '122'],
    ['0121', '121'],
    [' 121 ', '121'],
    ['999', '999'],
  ])('duration %j -> exact message for %s minutes', (input, shown) => {
    expect(run('11:30', input)).toMatchObject({ available: false, reason: 'INVALID_DURATION', message: OVER(shown) });
  });

  // AI review S2: very long numbers are capped instead of printing 1e+24 / Infinity.
  it.each(['1000', '1'.repeat(25), '1'.repeat(400)])('huge duration (%s chars) -> "more than 999"', (input) => {
    expect(run('11:30', input).message).toBe(OVER('more than 999'));
  });

  // AI review T1: the safety assertion must exercise the NEW branch, not the generic one.
  it('the >120 message contains no markup characters', () => {
    expect(run('11:30', '121').message).not.toMatch(/[<>"']/);
  });

  // Human review comment 1: non-numeric and empty input still get the unchanged generic message.
  it.each(['abc', '', '<b>121</b>', '12.5', '-5'])('non-numeric / invalid %j -> unchanged generic message', (input) => {
    expect(run('11:30', input)).toMatchObject({ reason: 'INVALID_DURATION', message: GENERIC });
  });

  it('0 minutes -> INVALID_DURATION with the unchanged 1–120 message', () => {
    expect(run('11:30', '0')).toMatchObject({ reason: 'INVALID_DURATION', message: GENERIC });
  });

  it('120 minutes (boundary) is valid', () => {
    expect(run('11:00', '120')).toMatchObject({ available: true, reason: 'OK' });
  });
});

// AI review T3: a 121-minute request is still reported as a duration problem before other rejections.
describe('check order unchanged for 121 minutes', () => {
  it.each([
    ['blocked room', '11:30', true],
    ['past start 08:00', '08:00', false],
    ['would end after 24:00', '23:30', false],
  ])('%s -> INVALID_DURATION with the new message', (_name, start, blocked) => {
    expect(run(start as string, '121', blocked as boolean)).toMatchObject({ reason: 'INVALID_DURATION', message: OVER('121') });
  });
});

describe('booking decisions unchanged (retest)', () => {
  it('overlap 10:30 + 60 -> OVERLAP', () => expect(run('10:30', '60').reason).toBe('OVERLAP'));
  it('blocked room -> BLOCKED', () => expect(run('11:30', '60', true).reason).toBe('BLOCKED'));
  it('adjacent 11:00–13:00 between both bookings -> OK', () => expect(run('11:00', '120').reason).toBe('OK'));
  it('existing bookings are unchanged after all checks', () => {
    const before = JSON.stringify(BOOKINGS);
    ['121', '0', '120', '60', 'abc', '1'.repeat(400)].forEach((d) => run('11:00', d));
    expect(JSON.stringify(BOOKINGS)).toBe(before);
    expect(BOOKINGS).toHaveLength(2);
  });
});
