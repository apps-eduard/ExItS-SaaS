# Stage B4+B5 report — Application integration, Business corrections and acceptance

[Project state](../../PROJECT_STATE.md) | [Runbook](../runbooks/b4-b5-integration.md) | [B5 report](STAGE-B5-pinoy-business-pos-application.md) | [B4 design](../architecture/stage-b4-pinoy-one-consumer-application.md) | [B3 report](STAGE-B3-session-and-authentication-isolation.md)

| Field | Value |
|---|---|
| Status | **Final: accepted and merged into `main`** (2026-12-22, fast-forward `52aaea41f..fae14864f`). Production cutover has not occurred; B6 not authorized |
| Date | 2026-12-21 (integration and corrective pass); 2026-12-22 (main merge) |
| Baseline | `main` `52aaea41fb0c2af82ad94278e17da3ad65312efc` |
| Worktree | `C:\Users\speed\Desktop\ExItS-B45-Integration` (Agent 1); Agent 2 on `fix/b4-consumer-integration` in `C:\Users\speed\Desktop\ExItS-B4-PinoyOne` |
| Authorization | Owner authorized B4+B5 integration, Business corrections and acceptance, the final corrective pass, and the main merge. B6/B7 and database separation not authorized |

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
- Device authorization on isolated hosts was corrected in the final corrective pass (R-174, below). Production enablement of device enforcement remains a cutover decision.
- No credentials, cookies, tickets or tokens are in Git or the shared handoff files.

## Protection evidence

- 2030 and 5178 untouched. Local Validation databases (15533/15534) and services untouched; the original run reached 25571 through a `Host=127.1` workaround, which the corrective pass replaced with a verified disposable database (R-176).
- No production configuration, deployment, migration against existing databases, B6/B7 work, new library or UI redesign.
- Portfolio independence: `ExItS.ArchitectureTests` 230/230 (no forbidden nested product or solution project).

## Risks

| ID | Item | State |
|---|---|---|
| R-170 | Business hosts on both APIs | Mitigated for isolated development; cutover open |
| R-173 | Set-primary not persisted (inherited Platform defect) | Resolved (`b6573320e`) |
| R-174 | Device authorizer did not forward the isolated-host session | Mitigated (`799984a79`); production enablement is a cutover decision |
| R-175 | B4 bundle budgets and catalog | Open (interim gate passes) |
| R-176 | POS Local Validation guard pinned loopback to 15534; launcher used `127.1` | Mitigated (`747b36816`); Platform API has no equivalent guard |
| R-177 | Local Validation login limiter queued instead of 429 | Resolved (`7253f31a1`) |
| R-178 | Two UI generations on `main` (independent apps and legacy combined client) can drift | Open until B8 |
| R-179 | Isolated stack: no Platform disposable-database guard; Platform restart revokes fixture membership | Open (dev tooling) |

## Final corrective pass (R-176, R-174, R-173, R-177)

Owner authorized a targeted corrective pass from `9e7207dd4`. Agent 1 owned R-176 and R-174; Agent 2
owned R-173, R-177 and the Consumer documentation correction on `fix/b45-platform-corrections`.

| Commit | Content |
|---|---|
| `747b36816` | `fix(pos)`: explicit verified disposable database for the isolated stack (R-176) |
| `799984a79` | `fix(pos)`: forward the caller's Platform session for device authorization (R-174) |
| `a2a5dd057` | `test(pos-web)`: device authorization on the isolated Business host (R-174) |
| `bbf9756dc` | Merge of `fix/b45-platform-corrections` `78f54d75f` (`b6573320e` R-173, `7253f31a1` R-177, `78f54d75f` Consumer motion-rule reference) |
| `6ad65a681` | `docs(b45)`: corrective pass recorded in the canonical documents |

**R-176 (B45-D07).** The `127.1` workaround is gone. The isolated stack declares a development-only
`DisposableDatabase`. The POS API refuses it in Production or without Local Validation, refuses
reserved ports, shared database names, a `postgres` owner, any host other than one loopback and any
connection string that disagrees with the declaration. It then verifies in the database that the
owner and the `exits-disposable-stack:v1` comment match the labelled container and generated marker.
The Local Validation rule (15534) now covers every loopback spelling. Evidence:

- 33 unit tests covering positive and negative cases.
- 7 Testcontainers tests: correct identity; wrong marker, container, owner or database; missing
  marker; unreachable server.
- Two clean API starts on fresh containers.
- Manual refusals for the old `127.1` workaround, a wrong marker, a reserved port and a foreign
  container.

**R-174 (B45-D05).** The POS device authorizer sends the caller's own Platform session as
`Authorization: PlatformSession`, resolved through the B3 cookie boundary, instead of the product
Bearer token Platform rejects. No browser cookie is forwarded. Real-stack results
(`e2e/b45-device-enforcement.spec.ts`, no mocks):

| Check | Enforcement on | Enforcement off |
|---|---|---|
| Registered device: cashier cash checkout (201, summary) | Passed | Passed |
| Unregistered device: Pay blocked; server 403 `application.pos_device.*` (not 503) | Passed | Not applicable |
| Revoked device (owner step-up revoke): Pay blocked; server 403 `application.pos_device.revoked` | Passed | Not applicable |
| Registered device on the same server path reaches sale validation (400), not the device gate | Passed | Not applicable |
| Unregistered browser checks out (Web/PWA policy unchanged) | Not applicable | Passed |
| Consumer and Platform Admin sessions: device authorize 401/403, no Business product token, POS sale refused | Passed | Passed |

Both modes were run before and after the Agent 2 merge.

**R-173 and R-177 (B45-D08).** Agent 2's branch was reviewed (mapper, organization-locked
transaction, conflict mapping, zero-queue sign-in limiter with `Retry-After`) and merged with no
conflicts.

### Final regression on `bbf9756dc`

| Check | Result |
|---|---|
| `ExItS.slnx` Release build | 0 errors, 112 warning lines (unchanged from the previous Release build; no new warnings from changed files) |
| Full .NET regression (12 projects, one at a time, TRX) | **5379 discovered / 5379 passed / 0 failed / 0 skipped / 0 unexecuted** (B3 baseline 5313; +66 new tests) |
| Database governance | 23 / 23 (POS and Platform governance guards, Personal integrity and query-plan evidence) |
| Architecture guards | 232 / 232 |
| B3 isolation suites | 46 / 46 (`PlatformApplicationIsolationTests` 34, `ApplicationSessionIsolationTests` 8, `PlatformApplicationSessionCookieBoundaryTests` 4) |
| Pinoy One typecheck, `guard:boundaries`, build, `guard:bundle` | OK |
| Business Web typecheck, build, `verify:bundle` | OK |
| Business Web Vitest | 3079 passed / 69 failed / 1 skipped (same 26 files): **inherited** |
| Pinoy One Vitest | 1502 passed / 19 failed (12 files): **inherited** |
| Cross-application acceptance (fresh disposable stack, merged code, both real apps) | Business 7/7, cross-app 3/3, Pinoy One live 6/6 |

The seller-fulfilment cross-app test needs a waiting order; it was placed through the real Pinoy One
UI as the linked customer before the run, because live scenario C fulfils its own order. A Platform
restart on the stack revokes the seeded owner's fixture membership (Local Validation `Full` seed
reconcile), so acceptance ran on a fresh stack (runbook updated).

## Teardown

The disposable stack, its containers and `.tmp-isolated-stack/` are removed after coordinated verification (see the runbook). Agent 2 released 2130 before integration runs.

## Main merge and architecture checkpoint (2026-12-22)

The owner authorized the merge into `main`, which was done by fast-forward.

- Before the merge, `origin/main` was `52aaea41f` and `origin/integration/b4-b5` was `fae14864f`. `main` was an ancestor, 39 commits behind.
- `main` was fast-forwarded with `--ff-only` in `C:\Users\speed\Desktop\ExItS-SaaS` and pushed normally.
- No feature branch or worktree was deleted. Two unrelated untracked files in the main worktree were left alone.

**Deployment implications.** None. The range has no deployment, CI, compose, Dockerfile or migration changes. Platform 102 and POS 148 migrations are unchanged. The Local Validation containers (5177, 8091–8095) run prebuilt images and were not rebuilt. The fast-local `dotnet watch` services on 5288 and 5290 hot-reloaded the merged code and stayed healthy; 5178 and 5195 kept running.

**Final structure on `main`:**

| Area | Path | Notes |
|---|---|---|
| Platform | `src/Platform/` | APIs, Application, Domain, Infrastructure and an independent Platform Admin (`ExItS.Platform.Admin.Web`, 5195) |
| Consumer | `src/Consumer/PinoyOne/ExItS.PinoyOne.Web` | Independent Pinoy One, temporary development port 2130; package Cursor rules in its `.cursor/rules/`; `guard:boundaries`, `guard:bundle` |
| Business | `src/Products/PinoyBusinessPOS/ExItS.PinoyBusinessPOS.Web` | Independent Business POS, port 2031; rule `.cursor/rules/pos-web-business-ui.mdc`; boundary guard test and `verify:bundle` |
| Legacy combined | `src/Products/PinoyBusinessPOS/ExItS.PinoyBusinessPOS.React` | 5178 fast-local, 5177 Local Validation; rollback path until B8 |
| Shared | `src/Shared/` | Approved technical contracts and infrastructure |
| Retired | `src/ExItS.Premium` | 0 tracked files; recoverable from `1fd074ebd` |

Protected legacy Consumer 2030 (`ExItS-Shadcn`) was not touched.

**Verification on `main` (`fae14864f`):**

| Check | Result |
|---|---|
| Application code versus `bbf9756dc` | Identical: only seven documentation files changed in `bbf9756dc..fae14864f`. The 5379 / 5379 full regression is reused |
| Release build `ExItS.slnx` | 0 errors, 112 warnings |
| `ExItS.ArchitectureTests` | 232 / 232 |
| Pinoy One `npm ci`, typecheck, `guard:boundaries`, build, `guard:bundle` | All pass |
| Business Web `npm ci`, typecheck, build, `verify:bundle` | All pass |
| Inherited Vitest failures | Unchanged and documented: Business 69 in 26 files, Pinoy One 19 in 12 files |
| Documentation links (canonical docs touched by the merge) | No broken relative links |

**Still not done:**

- Database separation (B7, optional): the Platform and POS databases are shared by all clients.
- Offline isolation (B6).
- Production hosts, cookie domains and OAuth origins (R-153, R-155, R-170).
- Production enablement of device enforcement (R-174).
- Retirement of the combined clients (B8).

## Next step

B6 — PWA, IndexedDB and offline isolation — is the next planned phase. It needs explicit owner authorization. Do not start B6 or B7 without it.
