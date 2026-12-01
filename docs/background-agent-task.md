# Background-agent task design — Issue #2 (Task #08)

Hypothetical task for an asynchronous coding agent. It was **not** run as a background agent; the regression
test for #2 was written in PR #3 under human review. The spec shows how the same work would be delegated safely.

## Task
> Add a regression test for a 121-minute request (issue #2) on an isolated feature branch, using fictional
> test data only. Return a diff, the full test output and a PR description. Do not merge or deploy.

## Boundaries
| Item | Allowed | Forbidden |
|---|---|---|
| Files (read) | whole repository except `.git/`, `.env*`, `.github/` secrets | anything outside the repository |
| Files (write) | `tests/duration-feedback.test.ts` (new or edited) only | `src/**`, `shared/contract.json`, `lowcode/**`, `.github/**`, `package*.json`, `README.md`, `AGENTS.md` |
| Commands | `npm ci`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `python python/test_booking.py`, read-only `git` (`status`, `diff`, `log`), `git add/commit` on the agent branch, `git push origin agent/issue-2-*` | `git push` to `main`, force-push, tag/branch deletion, `gh pr merge`, `gh api` writes to settings, `npm install <new pkg>`, `curl`/network calls other than npm registry and GitHub |
| Branch | `agent/issue-2-<date>` created from the current `main` | committing on `main` or on a human's branch |
| Data | fictional bookings from `shared/contract.json` | real names, credentials, production data |
| Secrets | none provided; the token can only push branches and open PRs | repository secrets, deploy keys, Pages/environment settings |
| Runtime | isolated container/sandbox, Node 22, Python 3, no GPU, **30 min** wall-clock, 2 retries max | long-running processes, servers exposed to the internet |

## Required output
1. Branch `agent/issue-2-*` with 1–2 commits, each with `Refs #2`.
2. `git diff main...` limited to the allowed file.
3. The full log of `npm run lint`, `typecheck`, `npm test` and `build`. The new test must **fail on the old message**
   (run against the parent commit) and pass on the branch.
4. A PR description: problem, changed files, test evidence, risks, and the open questions the agent could not resolve.
5. No self-approval and no merge.

## Human approval gate
- A human reviewer reads the diff against issue #2's acceptance criteria. The diff must be limited to the test
  file: any change to `src/` or data means an automatic **request changes**.
- CI `checks` must be green. Branch protection on `main` requires a PR and passing checks and forbids
  force-pushes, even for admins.
- The reviewer reruns at least one test locally and verifies any claim in the PR description.
- Only the human merges.

## Rollback
- Before merge: close the PR and delete the `agent/issue-2-*` branch. `main` is untouched.
- After merge: `git revert <merge-commit>` on a new branch → PR → review → merge. Pages redeploys the previous
  version automatically from `main`.
- If the agent violated a boundary (for example touched `src/`): revoke its token, delete its branches, and
  record the incident in the issue.
