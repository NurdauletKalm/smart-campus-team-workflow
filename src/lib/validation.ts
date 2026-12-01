// Practice #12 — input validation layer (AC1, AC2, AC6).
// Pure functions: no React, no booking data. Turns raw form strings into a validated request
// or a reason code + readable message. Raw user input is never echoed back into messages.
import { DAY_MINUTES, MAX_DURATION, parseMinutes, toHHMM } from './availability';

export type ReasonCode = 'OK' | 'OVERLAP' | 'BLOCKED' | 'INVALID_DURATION' | 'PAST_START' | 'INVALID_INPUT';

/** Largest duration echoed back in a message; larger values are shown as "more than 999". */
export const MAX_SHOWN_DURATION = 999;

export type RawRequest = { startTime: string; duration: string };

export type ValidRequest = { ok: true; start: number; end: number; duration: number };
export type InvalidRequest = { ok: false; reason: ReasonCode; message: string };

/** "HH:MM" (24h, 00:00–23:59) → minutes after midnight, otherwise NaN. */
export function parseClock(input: string): number {
  const m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(input.trim());
  return m ? Number(m[1]) * 60 + Number(m[2]) : NaN;
}

export function validateRequest(raw: RawRequest, now: number): ValidRequest | InvalidRequest {
  const start = parseClock(raw.startTime);
  if (Number.isNaN(start)) {
    return { ok: false, reason: 'INVALID_INPUT', message: 'Enter a start time in 24-hour HH:MM format, e.g. 11:30.' };
  }
  const duration = parseMinutes(raw.duration.trim());
  // Issue #1: say what is wrong when the maximum is exceeded. Only the validated whole number is shown,
  // never the raw input; the decision (INVALID_DURATION) is unchanged.
  // NaN > MAX_DURATION is false, so non-numeric input falls through to the generic message below
  // (pinned by a regression test, review comment on PR #3).
  if (duration > MAX_DURATION) {
    // AI review S2: very long digit strings would print as "1e+24" or "Infinity"; cap what is shown.
    const shown = duration > MAX_SHOWN_DURATION ? `more than ${MAX_SHOWN_DURATION}` : String(duration);
    return {
      ok: false,
      reason: 'INVALID_DURATION',
      message: `Duration is ${shown} minutes, but the maximum is ${MAX_DURATION} minutes. Choose ${MAX_DURATION} minutes or less.`,
    };
  }
  if (Number.isNaN(duration) || duration < 1) {
    return {
      ok: false,
      reason: 'INVALID_DURATION',
      message: `Duration must be a whole number of minutes from 1 to ${MAX_DURATION}.`,
    };
  }
  const end = start + duration;
  if (end > DAY_MINUTES) {
    return { ok: false, reason: 'INVALID_INPUT', message: 'The booking must end by 24:00 on the same day.' };
  }
  if (start <= now) {
    return {
      ok: false,
      reason: 'PAST_START',
      message: `Start time ${toHHMM(start)} is not in the future (current time is ${toHHMM(now)}).`,
    };
  }
  return { ok: true, start, end, duration };
}
