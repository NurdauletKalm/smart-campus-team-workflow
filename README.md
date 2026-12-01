# Smart Campus Room Availability Checker — Team Workflow (Practice #13)

Room 304 (Innovation Lab) availability checker, the code-based build from Practices #09–#12. This repository
is used for Practice #13: issues → branch → commits → pull request → human and AI review → safe merge.

- **Live demo:** https://nurdauletkalm.github.io/smart-campus-team-workflow/
- **Baseline:** the final Practice #12 code (source commit `0aec49f` in `smart-campus-room-checker-p12`),
  imported here as the first commit.
- Fictional data only: one room, fixed bookings, simulated clock `now = 09:00`. No login, no database,
  no external services.

## Setup

Requires Node.js 20 or newer (tested with 22 and 26) and Python 3 for the reference tests.

```bash
npm ci              # install exact versions from package-lock.json
npm run dev         # http://localhost:5173
```

## Tests and checks

```bash
npm run lint        # ESLint
npm run typecheck   # TypeScript
npm test            # Vitest: contract T1–T8, parity and regression tests
npm run build       # production build in dist/
cd python && python test_booking.py   # Python reference rules
```

CI (`.github/workflows/ci.yml`) runs lint, typecheck, tests and build on every pull request and on `main`.
`main` is protected: changes arrive only through pull requests with passing checks.

## Acceptance criteria

| ID | Rule |
|---|---|
| AC1 | Start time is in the future (after `now`). |
| AC2 | Duration is > 0 and ≤ 120 minutes. |
| AC3 | Overlapping bookings are unavailable (touching endpoints are allowed). |
| AC4 | A blocked room is unavailable. |
| AC5 | The result is clear; existing bookings remain unchanged. |
| AC6 | Invalid inputs show understandable feedback. |

Duration feedback (Issue #1, reason code `INVALID_DURATION` in both cases):

| Input | Message |
|---|---|
| over 120 (e.g. `121`) | `Duration is 121 minutes, but the maximum is 120 minutes. Choose 120 minutes or less.` (values above 999 are shown as `more than 999`) |
| `0`, empty or not a whole number | `Duration must be a whole number of minutes from 1 to 120.` |

The Appsmith low-code build (`lowcode/`) still shows the generic message for both cases; see issue #4.

## Workflow

1. Open an issue with current behaviour, expected behaviour and acceptance criteria.
2. Create a branch `fix/<topic>` or `test/<topic>` and commit with `Refs #<issue>`.
3. Open a pull request into `main` that links the issue, the test evidence and the risks.
4. A human reviewer reads the diff and leaves comments; the author responds.
5. Merge only when CI is green and the reviewer approved; the issue closes from the PR.
