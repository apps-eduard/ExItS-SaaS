# Repository Instructions

## Start here

Read [`PROJECT_STATE.md`](PROJECT_STATE.md) first. Then open only the canonical documents required by the current task. Do not scan the whole repository by default.

Meaningful development work must update project status, decisions, verification evidence, and next steps.

Port **2030** is the current Personal implementation and is protected. Never replace it with legacy Personal from **5178**. Stage A2 design is documented. Stage B0–B2 are complete and Stage B3 session isolation (A2-D10) is implemented. B4 (Consumer) and B5 (Business POS) are complete and merged into `main` (2026-12-22). The independent apps are Pinoy One in `src/Consumer/PinoyOne/ExItS.PinoyOne.Web` (temporary development port `one.exits.localhost:2130`; package rules in its `.cursor/rules/`) and Pinoy Business POS Web in `src/Products/PinoyBusinessPOS/ExItS.PinoyBusinessPOS.Web` (independent POS port `pos.exits.localhost:2031`; rule `.cursor/rules/pos-web-business-ui.mdc`). The legacy combined client `ExItS.PinoyBusinessPOS.React` (5178, 5177) and protected 2030 stay in service as the rollback path. Database separation and production cutover have not happened. B6 (storage, PWA and checkout recovery isolation) was owner-authorized, independently accepted, merged into `main` under Stage B6.4, and **formally closed** on 2026-12-23 after B6.4 independent acceptance **PASS** on `ab2cb4c0f`. Each app owns only its named service worker, caches, IndexedDB and storage keys; never clear another app's storage, never run Workbox's same-origin `cleanupOutdatedCaches`, and never describe browser storage as permanent. Cross-application verification uses the disposable stack in `docs/runbooks/b4-b5-integration.md`, never Local Validation. `src/` holds only `Platform/`, `Consumer/`, `Products/` and `Shared/` (enforced by `SourceTreeStructureArchitectureTests`); the obsolete ExItS Premium playground (`src/ExItS.Premium`, port 5180) is retired and must not be recreated. B6 is formally closed. B7.1.1 foundation is merged into `main` at `580e33db7`. B7.3.2D and B7.4.1 are independently accepted on their branches. B7.5 combined Consumer architecture is on `integration/b75-consumer-combined` and awaits independent acceptance. Do not merge B7.5, cut over runtime, mutate Local Validation, start B8, or perform production database separation unless the owner explicitly authorizes that step. Authentication, session, cookie and proxy changes follow `.cursor/rules/exits-application-session-isolation.mdc`; schema changes follow the `exits-database-*` rules. Final implementation, investigation, and verification reports follow `.cursor/rules/exits-task-report.mdc`.

## Git workflow

- Start every task from a clean working tree.
- Verify `main = origin/main`.
- Review staged and unstaged changes before committing.
- Build and test before pushing.
- Create focused commits.
- Push normally to `origin/main`.
- Never force-push, reset shared history, or rewrite shared history.
- Report every commit hash.

## Conventional Commits

Use these prefixes:

- `feat:` new user-facing behavior or UI
- `fix:` bug correction
- `test:` tests only
- `docs:` documentation only
- `refactor:` internal restructuring without behavior change
- `chore:` maintenance, tooling, or dependency work

Use scopes where helpful:

- `feat(pos): improve manager dashboard`
- `fix(platform): prevent duplicate role assignments`
- `test(pos): cover account-menu navigation`
- `docs(p15): record RBAC implementation`

## New and copied files

- Treat every non-ignored file added anywhere under the repository root as part of the working tree.
- Always run `git status --short` before and after implementation.
- Review all `??` untracked files.
- Never silently ignore or discard a new file.
- Add intended new files explicitly or with `git add -A` only after reviewing them.
- Do not commit generated outputs, secrets, credentials, local environment files, build artifacts, caches, APKs, binaries, or IDE folders.
- Use `.gitignore` only for files that should never be version-controlled.
- If a new file is unexpectedly ignored, run:
  `git check-ignore -v <path>`
- If a copied file belongs in source control, ensure it is not covered by an incorrect ignore rule.
- Do not automatically commit every copied file without review.

## End-of-task verification

Run:

- `git status --short`
- `git diff`
- `git diff --cached`
- relevant build/tests
- `git push origin main`
- final `git status`

Finish only when:

- `main = origin/main`
- working tree is clean
- all intended new files are committed
- ignored/generated/local files remain uncommitted

## Pre-commit safety check (manual)

This repository does **not** use a managed Git hooks path (no `.githooks` / `core.hooksPath`). Do not silently change other developers' local Git config.

Before committing, run:

```powershell
powershell -File scripts/git/pre-commit-check.ps1
```

The script reports untracked files, staged files, and obvious staged secrets or generated artifacts. It does **not** auto-stage or auto-commit.

### Optional local hook wiring

A developer may opt in locally (not required for the team):

```powershell
# Example: .git/hooks/pre-commit (Git Bash / sh):
#   #!/bin/sh
#   powershell.exe -NoProfile -File scripts/git/pre-commit-check.ps1
```

Prefer documenting and running the script manually so configuration stays opt-in.
