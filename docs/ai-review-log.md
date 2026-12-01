# AI review log — PR #3 (Task #07)

**Reviewer:** Claude Code read-only "Explore" agent (model Claude Opus 5.5). It has no file-editing tools.
**Date:** 1 December 2026. **Input:** `git diff main...fix/duration-feedback -- src tests` (head `b285446`)
plus the files it depends on.
**Prompt summary:** "You are a read-only reviewer. Do not modify files. Review PR #3 from three perspectives,
security, performance and tests. Return findings with ID, perspective, severity, file:line, claim, how to
verify, and your confidence."

Every claim was checked independently. The commands and output are in `docs/evidence/t07-ai-review-verification.txt`.

| ID | Perspective | Severity | Location | Claim | Independent verification | Status | Action |
|---|---|---|---|---|---|---|---|
| S1 | Security | info | validation.ts:31, App.tsx:156 | The new message cannot carry markup: only the parsed integer is interpolated and React escapes text | `121<img src=x onerror=alert(1)>` → generic message, no `<` | Confirmed (no vulnerability) | None |
| S2 | Security/robustness | low | validation.ts:31 | Very long digit strings print as `1e+24` or `Infinity` | 25 digits → "1.11e+24 minutes"; 400 digits → "Infinity minutes" | **Confirmed** | **Fixed:** shown as "more than 999" + tests |
| S3 | Security/privacy | info | validation.ts:25–26 | Input is normalised (`0121`, ` 121 ` → 121), never echoed raw | ` 0121 ` → "Duration is 121 minutes…" | Confirmed (no issue) | Exact-message tests added (T2) |
| P1 | Performance | info | validation.ts:27–40 | No regression: one extra comparison, no allocation on the success path | 1e5 calls on the branch: 15.7 ms. The main branch was **not** benchmarked, so the "no difference" comparison is unmeasured | Unverified (comparison) | None |
| P2 | Performance | low | availability.ts:17 | Unbounded input length means unbounded work (pre-existing) | 1,000,000-digit input: 1.3 ms, no measurable impact | Unsupported | None |
| T1 | Tests | medium | duration-feedback.test.ts:21 | The `<b>121</b>` assertion never reaches the new branch | `<b>121</b>` → generic message (NaN path) | **Confirmed** | **Fixed:** markup assertion on `121`; `<b>121</b>` now expects the generic message |
| T2 | Tests | medium | duration-feedback.test.ts:17–22 | Missing 122 / `0121` / ` 121 `; `toContain` is weak | Code reading; no such cases existed | **Confirmed** | **Fixed:** exact-message `it.each` |
| T3 | Tests | medium | (missing) | No test that 121 still wins over blocked / past / end-of-day | Behaviour correct today (INVALID_DURATION for all three); test gap real | **Confirmed** (gap) | **Fixed:** 3 precedence tests |
| T4 | Tests/parity | low | lowcode/Checker.jsobject.js:30 | The low-code build still shows the old message | `decide('11:30','121')` → old generic text | **Confirmed** | Deferred to **issue #4** (outside #1 scope); duplicate 120-minute test removed |

**Summary:** 9 findings. 6 confirmed (4 led to changes, S1 and S3 needed none), 1 unverified (P1), 1
unsupported (P2), and T4 confirmed but deferred. No claim was accepted without running it.
