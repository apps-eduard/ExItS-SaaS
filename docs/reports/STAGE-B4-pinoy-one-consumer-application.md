# Stage B4 — Pinoy One Consumer application (completion report)

## Status

Implemented and verified on branch `feat/b4-pinoy-one-web` (from `origin/main` `52aaea41f`).
Not merged to `main`. No production cutover. Ready for integration review together with B5.

## Delivered capability

- Independent Consumer web application at `src/Consumer/PinoyOne/ExItS.PinoyOne.Web/`, extracted
  from recovery checkpoint `c30bbe170`. The checkpoint and the protected 2030 worktree were read
  only.
- All Consumer routes and capabilities from the checkpoint. See the
  [feature parity matrix](../architecture/stage-b4-pinoy-one-feature-parity.md).
- Business surfaces, seller POS clients, offline Personal storage, Business CSS and map libraries
  removed from the package. Boundary and bundle guards prevent their return.
- B3 session model: Consumer cookie only, Business entry through a one-time web handoff ticket,
  never by converting the Consumer session. Staff workplaces hand off to the Business sign-in.
- Pinoy One PWA identity and service worker.
- D01 and D17 fixed. D14 and D16 resolved by extraction.

Architecture and dependency ownership:
[stage-b4-pinoy-one-consumer-application.md](../architecture/stage-b4-pinoy-one-consumer-application.md).

## Explicit exclusions

- No Pinoy Business application work (B5 belongs to the other agent).
- No B6 offline data migration and no B7 database extraction.
- No API, migration, database or server change. No change to the combined React package, 2030,
  5178 or 5177.
- No redesign and no new library. D02, D03, D05, D07–D13 remain as recorded in B1.
- No production deployment, Cloudflare change or production configuration.
- Root status documents not edited on this branch, by instruction.

## Persistence and migrations

None. Pinoy One has no database. The live verification applied the existing Platform migrations to
a disposable container only.

## Build and test evidence

All commands run in the worktree package after a clean `npm ci`.

| Check | Result |
| --- | --- |
| `npm ci` | success |
| `npm run typecheck` | clean |
| `npm run build` | success; precache 229 entries / 4,629.29 KiB |
| `npm run guard:boundaries` | OK |
| `npm run guard:bundle` | OK (interim entry budget met; proposed budgets reported over) |
| `node scripts/validate-pwa.mjs` | passed |
| `npm run lint` | 26 errors, 125 warnings; all 26 errors exist unchanged at the checkpoint |
| `npm test` (vitest) | 668 files, 1498 tests: 1479 passed, 19 failed; all 19 fail identically at the checkpoint |
| Playwright mocked (`npm run test:e2e`) | 16 passed, 1 skipped (live suite, opt-in) |
| Playwright visual | 40 of 40 captures, sizes match B1 |
| Playwright live (B3) | 1 passed |
| `dotnet build ExItS.slnx -c Release` | 0 errors, 112 existing warnings (no .NET code changed) |
| .NET architecture tests | 230 passed, 0 failed, 0 skipped (includes repository safety guards) |
| .NET unit and guard projects (Platform, POS, POS API client, BNPL, Loan, Pawn, Deployment, Local Validation supervisor, Backup/Restore) | 4,088 passed, 0 failed, 0 skipped |
| .NET PostgreSQL integration suites | not re-run; no .NET, schema or API change in B4 |

### Baseline vitest failures (identical at checkpoint `c30bbe170`)

Reproduced on a pristine export of the checkpoint with the same dependencies:

| Suite | Failures |
| --- | --- |
| message-parity | 7 |
| connectivity-notice Filipino copy | 1 |
| page-back-nav | 1 |
| design-studio-auth-nav | 1 |
| shared-ui-architecture "Animate UI only inside wrappers" | 1 |
| ui-standards-appearance | 2 |
| personal-notifications localize | 1 |
| studio-controls-shapes | 1 |
| exits-token-inheritance | 1 |
| motion-presets | 1 |
| control-density | 1 |
| ExitsSignatureBackground | 1 |

None was weakened, skipped or deleted.

### Lint

The 26 remaining errors were attributed file by file against the checkpoint: every one exists there.
The 40 lint errors introduced by B4 no-op cache stubs were fixed.

## Test changes and rationale

| Change | Count | Rationale |
| --- | --- | --- |
| Checkpoint tests carried over unchanged | 207 | — |
| Checkpoint tests relocated with their subject (UI Standards locks to `src/design-system/locks`, Design Studio to `src/design-studio`, buyer POS client, customer link status, receipt identity) | 57 | 32 differ only in import and file paths. The rest also update source paths. One assertion was dropped: it checked the Business `AppTopBar`, which is not in Pinoy One. |
| Checkpoint tests changed in place | 45 | Business, workspace and seller cases replaced by Consumer equivalents (handoff instead of in-app organization switch, Personal shell instead of operations shell, Pinoy One manifest instead of POS manifest, buyer token instead of POS session grant). Assertion counts were compared per file; every reduction removes an assertion about a Business module, page or route that Pinoy One no longer contains, or a duplicate case. |
| New Pinoy One tests | 8 | e2e (routes, boundaries, visual, live), guard self-tests, host configuration tests |
| Checkpoint tests removed | 444 | Each tests Business code removed from the package (inventory 54, UI Standards Business galleries 40, purchasing 37, POS API clients 32, Business components 23, offline engine 22, customers 21, branches 19, catalog 17, reports 15, checkout 14, and smaller Business areas). Each was checked: either its imports no longer resolve, or it reads Business source files that are not in Pinoy One, or it tests a Business-only function. |
| Removed by mistake, restored | 2 | `ExitsMultiSelect.test.tsx` restored unchanged. `ExitsChipBar.count.test.tsx` restored without its `FilterChip` case, because `FilterChip` is Business-only and not shipped. |

The previous Playwright suites (443 files) targeted the combined Business application and were
replaced by the Pinoy One suites.

## Mocked versus genuine verification

| Area | Mocked | Genuine (disposable API and PostgreSQL) |
| --- | --- | --- |
| Register, activate, sign in | — | yes |
| Consumer cookie host-only and HttpOnly, no Business cookie | — | yes |
| To-do create and display | yes | yes |
| Business host rejects Consumer session | — | yes (`me` 401) |
| Start a Business without session conversion | unit | yes (201, empty `sessionToken`) |
| Web handoff ticket and Business redeem | yes | yes (Business cookie only on Business host) |
| Ticket redeem on Consumer host rejected | — | yes |
| Sign-out ends only the Consumer session | unit | yes |
| Switch to business button wiring | yes | API only (button needs an active POS plan) |
| Organization session denied on Consumer routes | yes | no |
| Shop, cart, checkout, orders | yes | no (POS API not started) |
| All 21 Consumer routes render in the Personal shell | yes | no |

Live run: disposable `postgres:18` container on a free loopback port, schema from the idempotent
migration script (98 tables), two synthetic seed rows, worktree Platform API on a free loopback port
with `ExItSApplicationHosts` for one/pos/admin. All temporary processes and the container were removed
afterwards. Local Validation containers and databases were not touched.

## Visual verification

40 captures (4 viewports × light and dark × 5 screens) compared with B1 using a per-pixel threshold.
Theme is stored before navigation so each screen mounts in its theme; two consecutive runs were
identical.

- Most screens differ by about 1% (data dates, removed UI Standards nav item).
- Light Home at 1024 and 1440 differ by 31–36%. B1 captured those screens with dark cards in light
  chrome (D04). Pinoy One renders light cards. Viewing both images confirms the B1 capture is the
  defective one. D04 was a B1 harness theme-switch artifact, not an application defect.
- Dark Shop differs by about 5%. B1 showed a light product card in dark mode (D06). Pinoy One renders
  the dark card. No targeted change was made; the same theme-timing cause is likely.
- D02 and D03 (quick-action clipping on Home) remain.

Evidence is kept outside Git.

## B1 defect status

| ID | Status |
| --- | --- |
| D01 | Fixed (Preferences in Personal shell) |
| D02, D03 | Remain (no redesign authorized) |
| D04 | Not an application defect (B1 capture timing) |
| D05, D07–D13 | Remain (no redesign authorized) |
| D06 | Not reproduced |
| D14 | Resolved (title Pinoy One; dev tools non-production only) |
| D15 | Unchanged (mock-isolation console noise) |
| D16 | Resolved (no POS page chunks) |
| D17 | Fixed (no UI Standards nav, production 404) |

## Performance

Entry JS gzip 451.10 → 344.93 kB, entry CSS 1.96 → 0.93 MB, initial assets 4.08 → 2.62 MB, precache
12.6 → 4.6 MiB, POS chunks 125 → 0. Details:
[stage-b4-pinoy-one-performance.md](../architecture/stage-b4-pinoy-one-performance.md).

## Security limitations

- Development hosts only (`*.localhost`). Production hosts, TLS and cookie domains are not configured.
- Host isolation depends on API `ExItSApplicationHosts`; APIs without it fall back to the legacy
  shared cookie.
- The authentication rate limit is per process and is consumed by sign-in page provider probes.
- Development-stage behavior is not described as production-secure.

## Portfolio independence

- Pinoy One imports nothing from `src/Products/**`; the combined package imports nothing from Pinoy
  One. Enforced by `guard:boundaries`.
- No nested foreign product tree, no new solution project. Solution architecture tests run before
  push.

## Risks and open decisions

- Entry and CSS size remain above the proposed budgets; the English catalog with Business copy is the
  main cause (backlog).
- Pinoy Business must implement `/session/establish` and `?login=` (see
  [integration notes](../architecture/stage-b4-pinoy-one-integration-notes.md)).
- Non-English catalogs still name Pinoy Business POS (suspended languages).

## Documents

- `docs/architecture/stage-b4-pinoy-one-consumer-application.md`
- `docs/architecture/stage-b4-pinoy-one-feature-parity.md`
- `docs/architecture/stage-b4-pinoy-one-performance.md`
- `docs/architecture/stage-b4-pinoy-one-integration-notes.md`
- `docs/runbooks/pinoy-one-launch.md`
- `docs/runbooks/pinoy-one-rollback.md`
- this report

## Git

Branch `feat/b4-pinoy-one-web` from `origin/main` `52aaea41f`, pushed to
`origin/feat/b4-pinoy-one-web` only. Not merged to `main`.

| Commit | Content |
| --- | --- |
| `708ea0956` | `feat(consumer): add Pinoy One web application` |
| `63e47dba0` | `test(consumer): add Pinoy One Playwright suites` |
| `b5099dfbd` | `docs(b4): record Pinoy One Consumer application` |
| this commit | `docs(b4): record B4 commit hashes` |

## B4+B5 integration corrections

Branch `fix/b4-consumer-integration` from `c4e5aab1b`, pushed to
`origin/fix/b4-consumer-integration` only. Not merged to `main`.

- `/session/establish` accepts only a `personal` handoff for a `Personal` account and opens only
  `/personal/...` paths. Any other session is signed out with an error.
- The POS buyer token grant is shared by concurrent callers and discarded after a session change.
  Before, one shop visit requested up to four grants against the per-IP sign-in limit.
- Pending action pairs on Workplaces, Connection requests and Utang invitations rendered the first
  button off-screen under the sidebar. They now use `exits-clean-list__trailing--pair`.
- Consumer Cursor rules and the 2030 audit note no longer describe Business or DEV-only surfaces as
  part of Pinoy One.
- Live acceptance: 12 of 12 passed against the isolated B4+B5 stack (see the
  [parity document](../architecture/stage-b4-pinoy-one-feature-parity.md)).
- Vitest 1502 passed and 19 failed (the same baseline list). Mocked Playwright 17 passed and 13
  skipped (live only). Typecheck, build, both guards and PWA validation pass.

| Commit | Content |
| --- | --- |
| `07db3f39c` | `fix(pinoy-one): accept only a personal handoff on session establish` |
| `33a0c8baf` | `fix(pinoy-one): share one POS buyer token grant` |
| `76b01502d` | `fix(pinoy-one): keep pending action pairs inside the content area` |
| `2227dcdc3` | `test(pinoy-one): add live B4+B5 acceptance suite` |
| this commit | `docs(pinoy-one): record B4+B5 integration corrections` |

## Next work package

Integration of B4 with B5 Pinoy Business: implement the Business `/session/establish` and
`?login=` entry points, configure `ExItSApplicationHosts`, then update the root status documents on
merge.
