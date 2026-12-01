// Issue #2: regression tests for the duration feedback changed in Issue #1.
import { describe, expect, it } from 'vitest';
import { checkRoom } from '../src/lib/checker';
import { BOOKINGS, NOW } from '../src/data/fixtures';

const run = (startTime: string, duration: string, blocked = false) =>
  checkRoom({ startTime, duration }, { now: NOW, blocked, bookings: BOOKINGS });

describe('duration feedback (Issue #1 / #2)', () => {
  it('121 minutes -> Unavailable INVALID_DURATION, message names 121 and the 120-minute maximum', () => {
    const d = run('11:30', '121');
    expect(d.available).toBe(false);
    expect(d.reason).toBe('INVALID_DURATION');
    expect(d.message).toBe('Duration is 121 minutes, but the maximum is 120 minutes. Choose 120 minutes or less.');
  });

  it('a very large duration is reported the same way and is not echoed as raw text', () => {
    const d = run('11:30', '9999');
    expect(d.reason).toBe('INVALID_DURATION');
    expect(d.message).toContain('9999 minutes');
    expect(run('11:30', '<b>121</b>').message).not.toContain('<');
  });

  it('0 minutes -> INVALID_DURATION with the unchanged 1–120 message', () => {
    const d = run('11:30', '0');
    expect(d.reason).toBe('INVALID_DURATION');
    expect(d.message).toBe('Duration must be a whole number of minutes from 1 to 120.');
  });

  it('120 minutes (boundary) is valid', () => {
    expect(run('11:00', '120')).toMatchObject({ available: true, reason: 'OK' });
  });
});

describe('booking decisions unchanged (retest)', () => {
  it('overlap 10:30 + 60 -> OVERLAP', () => expect(run('10:30', '60').reason).toBe('OVERLAP'));
  it('blocked room -> BLOCKED', () => expect(run('11:30', '60', true).reason).toBe('BLOCKED'));
  it('adjacent 11:00–13:00 between both bookings -> OK', () => expect(run('11:00', '120').reason).toBe('OK'));
  it('existing bookings are unchanged after all checks', () => {
    const before = JSON.stringify(BOOKINGS);
    ['121', '0', '120', '60'].forEach((d) => run('11:00', d));
    expect(JSON.stringify(BOOKINGS)).toBe(before);
    expect(BOOKINGS).toHaveLength(2);
  });
});
