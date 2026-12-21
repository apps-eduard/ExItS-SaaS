# Stage B4+B5 report — Application integration, Business corrections and acceptance

[Project state](../../PROJECT_STATE.md) | [Runbook](../runbooks/b4-b5-integration.md) | [B5 report](STAGE-B5-pinoy-business-pos-application.md) | [B4 design](../architecture/stage-b4-pinoy-one-consumer-application.md) | [B3 report](STAGE-B3-session-and-authentication-isolation.md)

| Field | Value |
|---|---|
| Status | Integrated and accepted on `integration/b4-b5`; **not merged into `main`** (needs owner approval) |
| Date | 2026-12-21 |
| Baseline | `main` `52aaea41fb0c2af82ad94278e17da3ad65312efc` |
| Worktree | `C:\Users\speed\Desktop\ExItS-B45-Integration` (Agent 1); Agent 2 on `fix/b4-consumer-integration` in `C:\Users\speed\Desktop\ExItS-B4-PinoyOne` |
| Authorization | Owner authorized B4+B5 integration, Business corrections and acceptance. B6/B7 and database separation not authorized |

## Merged branches

| Branch | Head | Merge commit |
|---|---|---|
| `feat/b5-pos-web` | `f467dead1` | `572336ab4` |
| `feat/b4-pinoy-one-web` | `c4e5aab1b` | `272868f97` |
| `fix/b4-consumer-integration` | `4f3e146bd` | `e0ac7f0a5` |

Integration commits:

| Commit | Content |
|---|---|
| `e4f4b599e` | `fix(pos-web)`: `?login=` staff login prefill |
| `ec3dc06c1` | `chore(tools)`: disposable isolated-host stack launcher |
| `a1171c456` | `test(pos-web)`: real-browser Business and cross-application acceptance |
| `9706eb193` | `test(pos-web)`: per-sale ledger assertions and a 20-second API timeout |
| `4b30d5056` | `chore(tools)`: stack fixtures and acceptance runner |
| `3627a8b83` | `docs`: integration runbook and risks R-173..R-177 |
| `49531ab89` | `docs(rules)`: agent rules for the integration branch |
| `537808e4d` | `docs`: project state, environments, ownership, roadmap and decisions |
| `770e9e8d1` | `test(pos-web)`: follow the server pickup flow when fulfilling a Pinoy One order |

## Business corrections

- **Staff login prefill (B45-D02).** Business sign-in reads `?login=` only when the value is a generated staff login (`<local>@ORG######`) and only prefills the field. The password is always required. Pinoy One never collects a staff password for sign-in.
- **Session establish.** Business `/session/establish` redeems only `targetApp = organization` tickets once; replay is refused. Verified, no change needed.
- **Identity boundaries.** A Consumer session cannot open Business; the Business app has its own cookie; staff identities are separate `@ORG` identities. Verified in the browser.
- **Real handoff (B45-D03).** Both directions use the existing single-use web-handoff ticket contract. No contract change.
- **Start a Business, subscription and staff contracts.** Fixtures create the business through Start a Business (Growth trial), invite and accept a cashier through the Mailpit token, and create a workplace invitation by ExItS ID. The acceptance suite opens Subscription (Change plan) and resolves an ownership-transfer target read-only.
- **R-170 (B45-D04).** The isolated launcher passes Consumer, Business and Admin hosts to **both** APIs. Local Validation and fast-local launchers are unchanged.
- **Route counts.** The B5 count is corrected to 181 unique Web paths (see the correction note in the B5 report). Seller orders routes are intact.

## Consumer integration

Agent 2 published `CONSUMER_READY.md` for `fix/b4-consumer-integration` `4f3e146bd`. It was reviewed and merged. Consumer corrections:

1. Pinoy One `/session/establish` accepts only `targetApp = personal` for a Personal account and opens only `/personal/...` paths.
2. The POS buyer token is one shared grant per session (before: up to four grants per shop visit, against the sign-in limiter).
3. Pending-invitation Accept buttons are no longer off-screen under the sidebar (opt-in Consumer class).
4. Workplace sign-in shows the generated login only and hands off to Business `/sign-in?login=`.

No Business, Platform, POS API, migration or database change came from the Consumer branch.

## Cross-application acceptance

Both real applications ran from this worktree (Business on `pos.exits.localhost:2031`, Pinoy One on `one.exits.localhost:2130`) against the disposable stack (PostgreSQL 25571, Mailpit 25572/25573, Platform API 6488, POS API 6490). No route mocks and no mocked destination application.

| Suite | Result |
|---|---|
| Business acceptance (`e2e/b45-business-acceptance.spec.ts`, Business) | **7 / 7 passed**: owner and organization; subscription and ownership read-only; `?login=` prefill; cash sale with its own ledger entry `SaleDeduction -1`; Manual GCash sale with `SaleDeduction -1` and no online provider options; Consumer session refused; sign-out independence and renewal |
| Cross-application (same spec, `-CrossApp`) | **3 / 3 passed**: Business→Pinoy One handoff; Pinoy One→Business handoff; seller fulfils a Pinoy One pickup order (accept, ready, cash payment, collected, complete; API shows Completed/Paid) on an order placed through the Pinoy One UI |
| Pinoy One live suite (`e2e/pinoy-one-live-acceptance.spec.ts`, Agent 2, from the integrated worktree) | **6 / 6 passed** (A/B, C, D, E, F, G; layout matrix excluded). Agent 2's earlier run against `e4f4b599e`: **12 / 12** |

Live commercial workflow covered: buyer linked by ExItS ID, shop, cart, cash checkout, seller fulfilment and completion; Business cash and Manual GCash sales with inventory movement per sale; online GCash/Card stay Coming Soon.

Observations (not changed): a full reload of a Business deep link returns to `/workspace` because the branch binding is in memory; the stack returns 404 for onboarding progress and the Google challenge (not configured).

## Authentication and isolation

- Cookies `.ExItS.Consumer.Session` and `.ExItS.Business.Session` are host-only and HttpOnly; each app ignores the other's cookie.
- Consumer sign-out leaves Business signed in; Business sign-out ends only Business.
- Handoff tickets are single-use, target-bound and never left in the URL.
- .NET B3 suites: `PlatformApplicationSessionCookieBoundaryTests` 4/4, `WebHandoffTests` 9/9, `ApplicationSessionIsolationTests` 8/8 (Testcontainers PostgreSQL).

## Build and regression

| Check | Result |
|---|---|
| `ExItS.slnx` restore + Release build | 0 errors, 102 warnings (same as B3 baseline) |
| `ExItS.ArchitectureTests` | 230 / 230 passed |
| Full .NET regression | Not rerun. Since `main` only three architecture-test files changed (no API, domain, infrastructure or migration code); the B3 regression on `main` (5313 / 0 failed) stands |
| Business Web typecheck, build, `verify:bundle`, PWA | OK (JS 8212 KiB, CSS 1005.9 KiB, 30 files) |
| Business Web Vitest | 3079 passed / 69 failed / 1 skipped of 3149. Same 26 files and 69 failures at the B5 head: **inherited** |
| Business Web mocked Playwright (`login-ux`, `auth-session`) | 5 passed / 1 failed. `auth-session` "mocked login happy path…" fails at the same step at the B5 head: **inherited** |
| Pinoy One typecheck, `guard:boundaries`, build (229 precache entries), `guard:bundle`, PWA | OK |
| Pinoy One Vitest | 1502 passed / 19 failed of 1521. Identical to the B4 baseline list (suspended locales, Design Studio guards): **inherited** |

No test was weakened, removed or allowlisted.

## Security limitations

- The disposable stack runs development-stage configuration (`Staging`, Local Validation seed, device enforcement off). It is not a production security claim.
- Production hosts, cookie domains and OAuth callbacks remain cutover work (R-153, R-155, R-170).
- Device authorization does not forward isolated-host cookies yet (R-174); enforcement must stay off on isolated hosts until fixed.
- No credentials, cookies, tickets or tokens are in Git or the shared handoff files.

## Protection evidence

- 2030 and 5178 untouched. Local Validation databases (15533/15534) and services untouched; the POS guard workaround writes `Host=127.1` to reach 25571 (R-176).
- No production configuration, deployment, migration against existing databases, B6/B7 work, new library or UI redesign.
- Portfolio independence: `ExItS.ArchitectureTests` 230/230 (no forbidden nested product or solution project).

## Risks

| ID | Item | State |
|---|---|---|
| R-170 | Business hosts on both APIs | Mitigated for isolated development; cutover open |
| R-173 | Set-primary not persisted (inherited Platform defect) | Open |
| R-174 | Device authorizer does not forward isolated-host cookies | Open (cutover) |
| R-175 | B4 bundle budgets and catalog | Open (interim gate passes) |
| R-176 | POS Local Validation guard pins loopback to 15534 | Workaround in launcher |
| R-177 | Local Validation login limiter queues instead of 429; agents share 127.0.0.1 | Open (dev only) |

## Teardown

The disposable stack, its containers and `.tmp-isolated-stack/` are removed after coordinated verification (see the runbook). Agent 2 released 2130 before integration runs.

## Next step

Owner review of `integration/b4-b5`, then an authorized merge into `main`. B6 only with explicit authorization.
