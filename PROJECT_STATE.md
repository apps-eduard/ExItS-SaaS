# ExItS Project State

Entry point for ChatGPT and Cursor. Read this file first, then only the documents required by the current task.

**Last verified:** 2026-12-25
**Current workstream:** Stage B — Architecture migration (separate from historical Phases 1–29)
**Current phase:** Stage B4+B5 complete and **merged into `main`** (2026-12-22). B0–B3 complete. Stage B6 is **formally closed** (2026-12-23) after B6.4 independent acceptance **PASS** on `ab2cb4c0f`. B7.1.1 foundation independent acceptance **PASS** and owner-authorized merge into `main` at `580e33db7`. B7.3.2D independent acceptance **PASS** on `integration/b732-consumer-hardening` (`1dc99d18d`). B7.4.1 independent acceptance **PASS** on `feat/b74-consumer-workflows` (`27b837a0c`). **B7.5** combined Consumer API and financial workflows are implemented on `integration/b75-consumer-combined` from merge `6ee1a4c79` and implementation `6904d3242`, and await independent acceptance. Runtime cutover, `main` merge, and B8 are not authorized.
**Architecture checkpoint:** **Owner Architecture Decision (2026-12-23, M-3.1.2 / B0-D14):** `.NET MAUI` was an abandoned initial application attempt and is permanently decommissioned across `ExItS.slnx` ([ADR-024](docs/decisions/ADR-024-react-only-client-standard-and-legacy-ui-retirement.md), [MAUI Decommission Report](docs/reports/MAUI_DECOMMISSION_REPORT.md)); supported application architecture is **React/TypeScript Web/PWA with `.NET` backend APIs and PostgreSQL**. Independent Consumer (Pinoy One, dev port 2130) and Business (Pinoy Business POS Web, dev port 2031) applications are implemented on `main` and accepted against real APIs ([B4+B5 report](docs/reports/STAGE-B4-B5-integration.md)). The protected legacy Consumer on 2030 and the legacy combined clients on 5178 and 5177 remain in service. Dedicated Consumer database separation is now a **mandatory pre-production requirement**. B7.1.1 foundation is merged into `main` at `580e33db7`. B7.3.2D and B7.4.1 are independently accepted on their branches. B7.5 combined Consumer architecture is on `integration/b75-consumer-combined` and is not merged. Runtime cutover has **not** started. Production cutover has **not** occurred.
**B6 (storage, PWA and checkout recovery isolation):** owner-authorized; implemented, integrated, independently accepted, and **merged into `main`** at `07c59f002` under Stage B6.4 ([B6 report](docs/reports/STAGE-B6-storage-isolation.md)). Stage B6.1.3 (`1f82c3f72`), Stage B6.1.4 (`0c88ca0d4`), Stage B6.1.5 (`478b73bd5`), and Stage B6.1.6 final PWA financial integrity remediation (`1ddbda80a`, accepted at `a4b56771f`; `DEF-B615-01`..`03`: durable scope-level overflow record `__scope_overflow__|<scopeKey>` independent of individual holds with atomic cross-tab submit revalidation and live-cart revision authorization; unified manual payment-reference serialization, transaction identity, `X-Pos-Payload-Hash`, and reconciliation across `Cash`, `Utang`, `ManualGCash`, `BankTransfer`, `Check`, and `ManualMaya`; and `409 pos.sale.id_payload_mismatch` recorded-transaction conflict classification) and Stage M-3.1 (`8fad3087c`) + M-3.1.1 (`7124b0fa1`) + M-3.1.2 (`201dacbf8f`, `208982338b`, accepted at `f67aadbce`) POS backend checkout concurrency, contract remediation, and legacy `.NET MAUI` decommissioning ([M-3.1.2 report](docs/reports/STAGE-M31-pos-checkout-concurrency-reliability.md)) passed independent acceptance, B6.2 integration, and B6.3 independent acceptance **PASS**. B6.4 resolved B63-OBS-01/02 hygiene and merged `integration/b6-storage` into `main`. B6.4 independent acceptance **PASS** on `ab2cb4c0f`. **B6 is formally closed** (2026-12-23). B7 architecture planning is complete. B7.1.1 foundation is merged into `main`. B7.5 combines the accepted Consumer API and financial workflows on `integration/b75-consumer-combined`. Platform runtime still hosts the 21 `personal_*` tables and Personal HTTP. Cutover, B7.5 `main` merge, and B8 remain unauthorized.

### Resume here (new session)

1. `src/` has exactly four roots: `Platform/` (identity, organizations, subscriptions, entitlements, Platform API and Admin), `Consumer/` (Pinoy One), `Products/` (independent Business products) and `Shared/`. `SourceTreeStructureArchitectureTests` enforces this.
2. Applications and ports:
   - Pinoy One Web: `src/Consumer/PinoyOne/ExItS.PinoyOne.Web`, temporary development port 2130.
   - Pinoy Business POS Web: `src/Products/PinoyBusinessPOS/ExItS.PinoyBusinessPOS.Web`, independent POS port 2031.
   - Platform Admin: `src/Platform/ExItS.Platform.Admin.Web`, port 5195.
   - Legacy combined client: `src/Products/PinoyBusinessPOS/ExItS.PinoyBusinessPOS.React`, ports 5178 and 5177. It stays the rollback path.
   - Protected legacy Consumer: 2030, in the separate `ExItS-Shadcn` worktree. Never modify it.
3. The two new apps never import each other. They meet only through the Platform and POS APIs and single-use web-handoff tickets. Their session isolation follows B3 (`ExItSApplicationHosts`), used today only by the disposable isolated stack.
4. Real cross-application testing uses the disposable stack in the [B4+B5 runbook](docs/runbooks/b4-b5-integration.md). Never use Local Validation or shared databases for it.
5. Still pending: independent acceptance of B7.5, later authorized Consumer cutover (mandatory before production), production hosts and cutover (R-153, R-155, R-170, and device enforcement R-174), and retirement of the combined clients (B8).
6. B6 browser storage: each independent app owns only its named service worker, caches, IndexedDB and keys ([ownership](docs/architecture/application-ownership-and-dependency-boundaries.md#browser-storage-ownership-b6-integrationb6-storage)). Business online checkout is crash-safe and reconciles ambiguous outcomes with the server ([recovery runbook](docs/runbooks/b6-checkout-recovery.md)).

## Identity and objectives

ExItS is an independent multi-product SaaS portfolio. Platform owns identity, organizations, plans, subscriptions, entitlements, and Platform Admin. Product operational data stays in the product database.

**Recorded direction (Consumer and Business are now separate applications on `main`; separate databases and production cutover are not done):**

- **Consumer / Pinoy One** is an independent cross-product consumer application. Personal Finance remains a Consumer domain.
- Consumer users may be customers of multiple products and may become business owners.
- **Business** is a classification and a potential shared design foundation for independent business products.

Distinguish current implementation, recorded direction, B0 authorized architectural direction, Stage A2 recommendations, and decisions awaiting owner approval. Planned products are not operational.

## Current verified architecture

Today the browser clients are:

| Client | Package | Current role |
|---|---|---|
| Combined React PWA (legacy, rollback) | `src/Products/PinoyBusinessPOS/ExItS.PinoyBusinessPOS.React` | Personal, Organization, and POS in one Vite app (5178 fast-local, 5177 Local Validation) |
| Pinoy One Web (B4, on `main`) | `src/Consumer/PinoyOne/ExItS.PinoyOne.Web` | Independent Consumer app on `one.exits.localhost:2130` (temporary development port) |
| Pinoy Business POS Web (B5, on `main`) | `src/Products/PinoyBusinessPOS/ExItS.PinoyBusinessPOS.Web` | Independent Business-only POS app on `pos.exits.localhost:2031` |
| Platform Admin React | `src/Platform/ExItS.Platform.Admin.Web` | Platform administration |
| APIs | Platform API + POS API | Separate databases. Live LV names: `exits_platform` and `exits_pos` |

Source structure (`main`): `src/` holds only `Platform/` (identity, organizations, subscriptions, entitlements, Platform Admin), `Consumer/` (Pinoy One), `Products/` (independent Business products) and `Shared/` (approved technical contracts and reusable infrastructure). An architecture guard enforces this. The obsolete ExItS Premium playground (`src/ExItS.Premium`, port 5180) is retired and must not be recreated ([ownership and boundaries](docs/architecture/application-ownership-and-dependency-boundaries.md#source-structure-standard)).

Port **2030** (`ExItS-Shadcn`, `feat/exits-shadcn-ui`) is the **current Personal implementation**. It is protected. It is not an obsolete workspace. Never replace it with legacy Personal from **5178**.

Port **5178** (`ExItS-SaaS` `main`) is the existing POS and legacy Personal migration source / reference.

Personal operational tables currently live in the Platform database. B7.5 combines the dedicated Consumer API with accepted financial workflows on `integration/b75-consumer-combined`. Pinoy One still calls Platform Personal HTTP. Cutover remains unauthorized.

Details: [B2 schema comparison](docs/architecture/stage-b2-schema-comparison.md), [B2 API inventory](docs/architecture/stage-b2-api-contract-inventory.md), [B2 remediation](docs/architecture/stage-b2-remediation-plan.md), [B0/B1 baseline](docs/architecture/stage-b0-b1-authorization-and-business-baseline.md), [A2 design](docs/architecture/stage-a2-enterprise-architecture-and-migration-design.md), [decision register](docs/architecture/stage-a2-decision-register.md), [enterprise architecture](docs/architecture/enterprise-architecture-and-portfolio.md), [Consumer](docs/architecture/consumer-architecture.md), [Business products](docs/architecture/business-product-architecture.md), [feature parity](docs/architecture/consumer-legacy-personal-feature-parity.md).

## Authoritative repositories and branches

| Path | Branch | Role |
|---|---|---|
| `C:\Users\speed\Desktop\ExItS-SaaS` | `main` | Canonical portfolio repo, 5178 reference, Local Validation |
| `C:\Users\speed\Desktop\ExItS-Shadcn` | `feat/exits-shadcn-ui` | Protected 2030 worktree. B0/B1 Agent 1 did not commit or push it. |

Remote: `https://github.com/apps-eduard/ExItS-SaaS.git`

Recoverable pre-B0/B1 `main` source checkpoint: `61b241b1d`.

## Ports — current versus planned

Canonical registry: [docs/development-environments.md](docs/development-environments.md).

| Port | Status | Assignment |
|---|---|---|
| **2030** | Current, protected | Current Personal / future Pinoy One destination |
| **5178** | Current | Existing POS + legacy Personal source |
| **5177** | Current | Local Validation / preview React (exclusive) |
| **5195** | Current | Fast-local Platform Admin |
| **5288 / 5290** | Current | Fast-local Platform / POS APIs |
| **8091 / 8092** | Current | Local Validation APIs |
| **8095** | Documented default | Local Validation Admin in compose/scripts |
| **8090** | Observed 2026-12-20 | Running Local Validation Admin container host mapping; not changed in Stage B0/B1 |
| **2031** | Implemented on `main` | Independent Pinoy Business POS Web, `http://pos.exits.localhost:2031` (`npm run dev` in the Web package) |
| **2130** | Implemented on `main` (temporary development port) | Independent Pinoy One Web, `http://one.exits.localhost:2130`. Does not replace protected 2030 |
| **2032** | Proposed | Pinoy Buy Now Pay Later |
| **2033** | Proposed | Pinoy Loan Manager |
| **2034** | Proposed | Pinoy Pawn Manager |
| **2035** | Proposed | Pinoy Service Pro |

2032–2035 are not running apps. 2031 and 2130 run only when started from their packages. The B4+B5 disposable stack uses temporary ports (PostgreSQL 25571, Mailpit 25572/25573, Platform 6488, POS 6490) through `tools/Start-IsolatedApplicationStack.ps1`; they are not reserved. Do not change ports without authorization.

Cookie scope is not isolated by port. Stage B3 isolates Consumer, Business and Platform Admin sessions by **host** and server-side session binding when `ExItSApplicationHosts` is configured; unconfigured hosts (2030, 5178, 5177, 5195, Local Validation) keep the legacy `.ExItS.Platform.Auth` cookie. See [B3 design](docs/architecture/stage-b3-session-and-authentication-isolation.md).

## Approved and pending decisions

**Recorded / authorized:** Consumer independence (ADR-025); Personal Finance as a Consumer domain; 2030 protection; Stage A as a separate workstream; Stages A–E roadmap; Stage A2 design; Stage B0–B1 authorization; Stage B2 investigation, contract freeze, and remediation planning; B0 architectural direction of one monorepo with independent application packages; Pinoy One sourced from 2030; POS sourced from 5178 toward proposed 2031; Platform Admin independent; Consumer/Business visual independence; existing React/TypeScript/Vite Web/PWA stack (`.NET MAUI` was an abandoned initial application attempt and is permanently decommissioned per B0-D14 / ADR-024 / M-3.1.2 `201dacbf8f`, guarded by `MauiDecommissionArchitectureTests`); Personal Finance Consumer-owned; POS business credit and seller orders POS-owned; Stage 2A.2+ visual work paused.

**Approved and implemented in B2/B3 (2026-12-21):** A2-D10 per-application host and cookie isolation with server-side session binding; online GCash and Card remain Coming Soon at checkout with or without a branch; Manual GCash supported; single employer per product and contact archive/restore preserved; `main` Personal migrations reconciled with 2030/LV (102).

**B7.1 recorded (feature branch, not merged):** A2-D05/D06 foundation approved; A2-D09 clean initialization for rehearsal; A2-D11 Personal HTTP remains on Platform until a later Consumer API authorization; B0-D10 database foundation started; B2-D02 remediated on the Consumer baseline only.

**Still pending:** independent acceptance of B7.1.1; Consumer API host (`A2-D11`) before production; runtime cutover and Platform `personal_*` removal; Platform B2-D02 index change; deployment separation and production host names; per-application external OAuth callback origins (R-153); public `/store` ownership; staff invitation accept origin after the split; Business design-foundation package; multiple employers per product; deferred B2 policy items (R-149, R-150, suspended staff invite, PO cancel precision, Pro `DefaultTrialDays`, Testing directory hours).

**Approved and implemented in B4+B5 (merged 2026-12-22):** independent Pinoy One and Pinoy Business POS Web packages; staff `?login=` prefill; cross-application handoff on existing contracts; verified disposable database for isolated testing (R-176); device authorization on isolated hosts (R-174); primary branch persistence (R-173); sign-in 429 without queueing (R-177); ExItS Premium playground retired.

**Implemented, accepted, and merged into `main` in B6 / B6.2 / B6.4 (decisions B6-P01…B6-P30, B0-D14, B6-C01, B6-C02, B6-I01, B6-I02, B6-I03):** exact per-app service worker and cache ownership without Workbox's same-origin sweep; ownership-verified cleanup; Business storage inventory, health and justified persistence; fail-closed offline database versioning; crash-safe Business online checkout with server reconciliation, cross-tab locks, update deferral, `HTTP 201` creation vs `HTTP 200` replay ownership, rejected-revision pruning, pre-dispatch session/token/workspace/shift binding, session-epoch `401` isolation, non-blocking `awaiting_decision` multi-tab holds, durable scope-level overflow protection (`__scope_overflow__|<scopeKey>`) with atomic cross-tab submit revalidation, unified manual payment-reference wire/identity/reconciliation across `ManualGCash`/`BankTransfer`/`Check`/`ManualMaya`, and `409 pos.sale.id_payload_mismatch` conflict classification; Pinoy One `pinoy-one.` storage namespace and account isolation (`B616_INDEPENDENT_ACCEPTANCE.md` **PASS** on `a4b56771f`, merged at `dd32f36ec`).

**Approved, accepted, and merged into `main` in M-3.1.2 / B6.2 / B6.4 (2026-12-23):** explicit Owner Architecture Decision permanently decommissioning all `.NET MAUI` components (`ExItS.PinoyBusinessPOS.LocalStore`, `Microsoft.Data.Sqlite`, C# MAUI offline dispatchers, `exitspos://auth/callback`, Android deployment validators; enforced by `MauiDecommissionArchitectureTests`) while preserving active Web/PWA offline stores/outbox and shared backend/C# HTTP `ApiClient` contracts; pure server-verified dual-compatible idempotency (`M311-DEF-01` + `M311-DEF-02`, including canonical HTTP query-string identity and Web/PWA `0`-byte `{}` upgrade/rollback bridge verified against actual Pre-M3.1 `e6404aaea7` POS API binary); and strict `ExistingSaleMatchesRequestAsync` parity (`M311-DEF-03`: quotation empty-line rejection, omitted manual Utang due-date rejection via `TryGetDefaultDueDateAsync`, omitted named Walk-In buyer rejection, and `ManualGCash | BankTransfer | ManualMaya | Check` reference parity; `M312_INDEPENDENT_ACCEPTANCE.md` **PASS** on `f67aadbce`, merged at `93a8bffb2`).

**Still pending after B6 closure:** independent acceptance of B7.1.1; later authorized Consumer cutover; Consumer API; production hosts and cutover configuration (R-155, R-170; production enablement of device enforcement, R-174); B8; retirement of the combined client (B8); Business visual direction; future product implementation order.

ADR: [ADR-025](docs/decisions/ADR-025-consumer-independence-and-business-product-separation.md). Historical ADRs remain in [docs/decisions/README.md](docs/decisions/README.md).

## Protected applications and constraints

- Do not modify, replace, or discard the 2030 Personal workspace without explicit authorization.
- Do not treat 5178 Personal as the source of truth for current Personal UX.
- Platform / product database boundaries, identity classes, and no cross-product FKs remain in force.
- UI projects must not reference Infrastructure, EF Core, or Npgsql.
- Development-stage APIs are not production-secure.
- Stage 1 / 1.1 / 1.2 visual isolation remains authoritative on `main`.
- Soft Glass, Hybrid Glass, and EHG are legacy references.
- Current employment runtime remains single active staff employer per product. Multiple employers is a pending business decision.
- B6 is formally closed. B7.1 foundation and B7.1.1 remediation are authorized on `feat/b7-consumer-foundation` only. Do not merge to `main`, cut over runtime, mutate Local Validation, or start B8 without explicit owner authorization.
- Never describe browser storage as permanent. Checkout recovery never replays a sale automatically and never invents an outcome.
- Keep the legacy combined client (`ExItS.PinoyBusinessPOS.React`, 5178/5177) and protected 2030 runnable until B8 acceptance; they are the rollback path for the new apps.
- B7.1 (2026-12-24, `feat/b7-consumer-foundation` `24882d038`, not merged): unwired `ConsumerDbContext`, 21-table baseline, 29 opaque cross-owner references. Independent acceptance of `313b0778e` **FAIL**.
- B7.1.1 (2026-12-24, `feat/b7-consumer-foundation` `63a6df7aa`, not merged): nine supporting indexes restored; shared-host pools Platform 24 + POS 32 + Consumer 12 = 68; owner/app/backup roles; design-time guards; restore auto-validation. Release build 0 errors, 110 warnings. Full suite **5332 passed / 0 failed / 0 skipped**. See [B7.1 foundation](docs/architecture/stage-b7-consumer-database-foundation.md) and [B7.1.1 report](docs/reports/STAGE-B711-consumer-foundation-remediation.md).
- Do not apply migrations to existing databases to close schema drift.
- Authentication, session, cookie and proxy changes follow [application session isolation](.cursor/rules/exits-application-session-isolation.mdc). Schema changes follow the `exits-database-*` rules and the [database architecture standard](docs/architecture/DATABASE_ARCHITECTURE_STANDARD.md).

## Known issues

- `org-ehg-isolation.test.ts` has **pre-existing failures** on `main` (`.org-ehg` in `globals.css`; EHG imports outside ui-standards). Not resolved.
- 2030 worktree is dirty. Stage B0/B1 Agent 1 did not modify 2030.
- Migration IDs are aligned: Platform **102** and POS **148** on `main`, 2030 and LV (the two 2030 Personal migrations were ported to `main` in B2 R1). LV databases were not migrated or reset.
- B3 regression (2026-12-21): full batched regression **5313 passed / 0 failed / 0 skipped / 0 unexecuted** of 5313 discovered across 12 test projects (Platform integration 449 and POS integration 546 on Testcontainers `postgres:18`). Release build: 0 errors, 102 warnings (existing analyzer warnings and the SSH.NET NU1903 advisory; none from files changed in B2/B3). B2 final closure's single failure (`MICA_FULL_API_E2E`, R-148) was resolved by the payment closure.
- Deferred B2 policy items (runtime unchanged) are listed in the [B2 report](docs/reports/STAGE-B2-database-schema-and-api-reconciliation.md#payment-closure-2026-12-21).
- B3 isolation is opt-in by host configuration. Only the disposable `tools/Start-IsolatedApplicationStack.ps1` configures `ExItSApplicationHosts`; fast-local, Local Validation, 2030, 5178 and 5177 keep the combined legacy session (R-155). External OAuth still uses one callback origin (R-153).
- B5 (2026-12-21, `feat/b5-pos-web`): independent Business POS package; authenticated E2E 5/5 against disposable services; unit and mocked Playwright failures match the combined-client baseline. Isolated Business sessions need `ExItSApplicationHosts` on **both** the Platform and POS APIs (R-170). See [B5 report](docs/reports/STAGE-B5-pinoy-business-pos-application.md).
- B4+B5 integration (2026-12-21, `integration/b4-b5`): real-browser acceptance with no mocked application. Business 7/7, cross-application 3/3 and Pinoy One live 6/6 passed with both real apps. Business Web unit failures (69 in 26 files) are identical at the B5 head and are inherited, as are the Pinoy One Vitest failures (19, B4 baseline) and the mocked Business `auth-session` happy path. ArchitectureTests 230/230; B3 isolation suites 21/21. Open items at that time (R-173, R-174, R-176, R-177) were closed by the final corrective pass below. See [integration report](docs/reports/STAGE-B4-B5-integration.md).
- B4+B5 final corrective pass (2026-12-21, `integration/b4-b5` at `bbf9756dc` plus docs):
  - **R-176:** the isolated stack uses a verified development-only `DisposableDatabase` (declared container, marker, port, database and owner, checked against the connection string and in the database) instead of the `127.1` workaround. Local Validation still pins every loopback spelling to 15534.
  - **R-174:** POS device authorization forwards the caller's own Platform session (`PlatformSession`), never browser cookies. Verified on the disposable stack with enforcement on and off. The Web/PWA policy is unchanged.
  - **R-173 and R-177:** Agent 2's `fix/b45-platform-corrections` (`78f54d75f`) was merged.
  - **Regression:** Release build 0 errors. Full .NET regression **5379 discovered / 5379 passed / 0 failed / 0 skipped / 0 unexecuted** (12 projects). Database governance 23/23, ArchitectureTests 232/232, B3 isolation 46/46. Both frontends build and pass their guards; Vitest failures are the inherited 69 (Business) and 19 (Pinoy One).
  - **Acceptance:** cross-application acceptance on a fresh stack with merged code: Business 7/7, cross-app 3/3, Pinoy One live 6/6.
  - **Follow-ups:** the Platform API has no equivalent disposable-database guard, and restarting Platform on the isolated stack revokes the seeded owner's fixture membership; start a fresh stack instead (runbook).
- B4+B5 main merge (2026-12-22): `main` was fast-forwarded from `52aaea41f` to `fae14864f` (39 commits, no merge commit, no conflicts). It adds no deployment, CI, compose or migration changes. Application code is identical to `bbf9756dc`, so the 5379/5379 regression stands. Checks on `main`: Release build 0 errors, 112 warnings; ArchitectureTests 232/232; both frontends pass clean install, typecheck, build and their boundary and bundle guards. Inherited Vitest failures are unchanged: Business 69 in 26 files, Pinoy One 19 in 12 files. The fast-local services on 5288 and 5290 hot-reloaded the merged code under `dotnet watch` and stayed healthy.
- B6 storage isolation (2026-12-22, `integration/b6-storage`, not merged into `main`): Business `feat/b6-pos-storage` and Consumer `feat/b6-consumer-storage` merged cleanly onto `main` `b2f4a8fc4`. No backend, migration, API contract or dependency change.
  - **Builds and guards:** Release build 0 errors (105 existing warnings); ArchitectureTests 232/232. Both packages pass clean install, typecheck, build, `test:pwa` and their bundle and boundary guards.
  - **Vitest:** Business 3200 tests, 3129 passed, 70 failed (27 files, all inherited), 1 skipped. Pinoy One 1562 tests, 1543 passed, 19 failed (all inherited). `UiStandardsPage` and `rmap-20-reports` time out only under load and pass alone.
  - **Playwright:** Business B6 mocked 10/10 on a production build (2 PWA isolation tests with the service worker enabled, 8 checkout recovery tests with it blocked; corrected in B6.1.3). Pinoy One mocked 17 passed / 13 live skipped and PWA 14/14. Business inherited `pwa`, `pwa-update` and `rmap-11` failures (9) are identical on `main` (R-182).
  - **Disposable stack:** B6 cross-app 3/3 (refresh, sign-out, upgrade and site-data clear of one app leave the other's worker, caches, IndexedDB, storage and session intact). Live lost-response checkout 1/1: one POST, one stock deduction, empty journal. B4+B5 Business 7/7 and cross-app handoff 2/2 regression (order fulfilment skipped, no pending order). Platform's only database connections were to the disposable container (R-179).
  - **New risks:** R-180 storage eviction, R-181 lease fallback, R-182 stale inherited specs, R-183 legacy client cache sweep, R-184 Pinoy One key migration on rollback. See [B6 report](docs/reports/STAGE-B6-storage-isolation.md).
- B6.1 critical transaction recovery corrections (2026-12-22, `integration/b6-storage`, not merged into `main`): an independent review found three defects in Business checkout recovery, each reproduced by a failing test first and fixed in the Business Web package only (no backend, migration, API contract or dependency change; online-only checkout and no automatic replay unchanged). (1) Identity: the recovery journal now keeps an immutable one-way fingerprint of the full wire payload, and a recorded sale completes the cart only when it matches; a different cart with the same total is shown as an earlier sale and is never cleared or reported paid. (2) Multi-tab: guarded, revision-checked journal transitions and `expectSaleId` mean a retry never becomes a fresh sale id after another tab resolved the attempt (`resolved_elsewhere`). (3) Check again always asks the server when online and permitted, classifying 401, 403, 404, 408, 429, 5xx and network failures. Decisions B6-P09…B6-P11; risks R-185 (closed), R-186…R-188; [report](docs/reports/STAGE-B6-storage-isolation.md#b61--critical-transaction-recovery-corrections-2026-12-22), [runbook](docs/runbooks/b6-checkout-recovery.md).
- B6.1.1 transaction integrity final corrections (2026-12-22, `integration/b6-storage`, not merged into `main`; Business Web package only, no backend, migration, API contract or dependency change; no automatic replay or offline checkout). (H-3) A late checkout answer no longer clears an unrelated cart: the session cart has a live identity (instance id, revision, user/organization/branch scope), a recorded sale clears only the exact confirmed cart and its own quotation, and the receipt opens only on the same mounted checkout for the newest submission; identical carts built separately are separate transactions. Recovery messages no longer claim a cart was charged or not charged ("Payment status is unknown. Check the transaction before charging again."). Journal `complete` is scoped and guarded, and stale account reads never become the current reference. Reproduced first in unit, mocked browser and real-API tests (service worker blocked and on); verified against the disposable stack (PostgreSQL 18). Decisions B6-P12…B6-P14; risks R-189…R-191 (closed), R-192, R-193; [report](docs/reports/STAGE-B6-storage-isolation.md#b611--transaction-integrity-final-corrections-2026-12-22).
- B6.1.2 unified checkout completion and duplicate sale prevention (2026-12-22, `integration/b6-storage`, not merged into `main`; Business Web package only, no backend, migration, API contract, journal schema or dependency change; no automatic replay or offline checkout). (NEW-1) After a lost response, a sale confirmed by Check again, reconnecting, re-entering checkout or another window left the cart, and Confirm recorded it again under a new sale id (two sales, two stock deductions). Every recorded answer now goes through one completion path: the session cart remembers the sale ids it was sent under, an owning cart is finished, a cart that may be that purchase is held until the cashier presses "Sell as a separate sale", and a cart with an unresolved sale is never sent under a new id. (NEW-3) Stale references no longer show "handled in another window" to a single-window cashier. (NEW-4) Unresolved messages are removed once the outcome is known. Reproduced first (unit 5/5 and mocked browser 16/17 failing on the baseline, with 2 sales for 1 cart). Decisions B6-P15, B6-P16; risks R-194…R-196 (closed), R-197, R-198; [report](docs/reports/STAGE-B6-storage-isolation.md#b612--unified-checkout-completion-and-duplicate-sale-prevention-2026-12-22), [runbook](docs/runbooks/b6-checkout-recovery.md).
  - **Evidence:** B6.1.2 unit 12/12; cart, checkout, storage, PWA and offline 381/381; mocked browser (production build) B6, B6.1, B6.1.2 and PWA isolation 43/43; disposable PostgreSQL 18 stack with real APIs 6/6 (service worker blocked) and 3/3 (service worker on, through the delay proxy). PostgreSQL afterwards: 13 sales, 13 distinct ids, 13 `SaleDeduction -1`, stock 100 → 87; lost response + Check again → 1 sale; reload with an identical cart → held, then 2 sales after confirmation; two intentional identical purchases → 2 sales. Full Business Vitest 70 failed in the 26 inherited files (69 on the baseline; the extra `ReceiveStockPage` case fails only under full-suite load and passes alone). The stack was torn down; 2030, 5177, 5178 and 15533/15534 were never touched.
  - **Next:** Agent 2 independent acceptance of B6.1.2 (backend M-3 is investigated separately). Merge into `main`, B7 and B8 need owner authorization.
- B6.1.3 checkout recovery isolation and confirmation durability (2026-12-22, branch `fix/b613-checkout-isolation` from `integration/b6-storage` `e6404aaea`; Business Web package only, no backend, migration, API contract, journal schema or dependency change; no automatic replay or offline checkout). (R-199) A delayed recovery or sale answer started by cashier A showed A's sale and amount to cashier B on the same device and held B's identical cart (also for branch and organization changes): every answer now carries its origin account, organization and branch, and settlement acts only while the live scope still matches (checked again after the stock refresh); stale answers show nothing, never touch the cart and stay for A. (R-200) An undecided hold was lost after a second reload or a sign-out and sign-in, selling the identical cart twice: the journal record is now kept while a cart is held and removed only on finish, a different-cart notice or "Sell as a separate sale". (R-201) Mocked checkout runs had been described as "service worker on"; every mocked checkout test blocks the worker, and the documents now separate the evidence classes. Decisions B6-P17, B6-P18; risks R-199…R-201 (closed), R-202…R-204; [report](docs/reports/STAGE-B6-storage-isolation.md#b613--checkout-recovery-isolation-and-confirmation-durability-2026-12-22), [runbook](docs/runbooks/b6-checkout-recovery.md).
  - **Evidence:** reproduced first (unit 4/6 and mocked browser 4/7 failing on the baseline, including 2 sales for 1 intended checkout). After the fix: unit B6.1.3 6/6, cart, checkout, storage, PWA and offline 387/387; mocked checkout with the service worker blocked 47/48 (the one failure is the R-193 sign-in flake and passes 3/3 alone), worker-enabled PWA isolation 2/2; disposable PostgreSQL 18 stack with real APIs 8/8 (worker blocked) and 4/4 (worker verified through the delay proxy); PostgreSQL afterwards 16 sales, 16 distinct ids, exactly one `SaleDeduction` each. Full Business Vitest 69 failed in the 26 inherited files. Four older mocked tests now take the explicit "Sell as a separate sale" step before their unchanged assertions. The stack was torn down; 2030, 5177, 5178, 15533/15534 and Agent 2's resources were never touched.
- B6.1.4–B6.1.6 final PWA financial integrity remediation (2026-12-22..2026-12-23, `fix/b613-checkout-isolation`, accepted at `a4b56771f`, integrated into `integration/b6-storage` in B6.2; **not** merged into `main`): B6.1.4 (`0c88ca0d4`: `HTTP 201` creation vs `HTTP 200` replay ownership, rejected-revision pruning, pre-dispatch session/token/workspace/shift binding, session-epoch `401` isolation, `awaiting_decision` multi-tab holds; `R-202`, `R-204..R-206` closed), B6.1.5 (`478b73bd5`: scoped one-shot PII-free `PendingQuotationConvert` v2, workspace/branch cart & checkout reset, read-only durable `awaiting_decision` holds with informational Dismiss, optional manual payment-reference identity & `409` mismatch hold, `refreshSession` stale-result guard; `R-208..R-212` closed), and B6.1.6 (`1ddbda80a`: durable scope-level overflow record `__scope_overflow__|<scopeKey>` with atomic `runExclusive` revalidation and live-cart revision authorization, unified manual payment-reference wire/hash/identity/reconciliation across `ManualGCash`/`BankTransfer`/`Check`/`ManualMaya`, and `409 pos.sale.id_payload_mismatch` classification; `R-213..R-215` closed; `B616_INDEPENDENT_ACCEPTANCE.md` **PASS**). Decisions B6-P19…B6-P30; [report](docs/reports/STAGE-B6-storage-isolation.md#b616--final-pwa-financial-integrity-remediation-2026-12-23).
- Stage M-3.1 + M-3.1.1 + M-3.1.2 POS backend checkout concurrency, contract remediation & legacy `.NET MAUI` decommissioning (2026-12-23, `fix/m3-pos-checkout-concurrency`, accepted at `f67aadbce`, integrated into `integration/b6-storage` in B6.2; **not** merged into `main`; zero migrations, zero new NuGet packages, `Microsoft.Data.Sqlite` removed, zero active PWA frontend edits):
  - **Owner Architecture Decision & Part A MAUI Decommissioning (`201dacbf8f`, `R-222`; `R-109` & `R-129` closed/retired):** `.NET MAUI` permanently decommissioned across `ExItS.slnx` (`ExItS.PinoyBusinessPOS.LocalStore`, `Microsoft.Data.Sqlite`, C# MAUI `IOfflineOperationDispatcher` classes, `20` MAUI-only local SQLite sync/outbox/diagnostics classes, `11` SQLite/dispatcher test files, `exitspos://auth/callback`, and Android CLI validators removed; `MauiDecommissionArchitectureTests` `3/3` added). Retained all shared Web/PWA backend services and C# HTTP `ApiClient` libraries ([MAUI Decommission Report](docs/reports/MAUI_DECOMMISSION_REPORT.md)).
  - **Resolved concurrency & contract findings (`M31-AUD-01..05` -> `R-216..R-221`, `M311-DEF-01..03` -> `R-223..R-225`):** (`R-216`) explicit Platform (`32`) + POS (`48`) Npgsql pool budgets (`80 <= 97` usable connections on `max_connections = 100`), derived branch metadata (`4 -> 2` cold calls), bounded concurrency + cancellation-safe singleflight coalescing (`PosPlatformOutboundCoordinator`), caller/verified-org-scoped `5s` metadata cache (`2xx` only), `15s` introspection cache with coalescing, and live non-cached device revocation checks; (`R-217`, `R-223`, `R-224`) pure server-verified dual-compatible idempotency (`v2-canonical` over `method + path + canonicalQueryHash + branchScope + canonicalBodyHash`, zero MAUI carve-outs, Web/PWA `0`-byte `{}` bridge, `PosPurchaseOrderClient` `{}` alignment, raw-segment query canonicalization before percent/plus decoding) verified across actual Pre-M3.1 (`e6404aaea7`) <-> M-3.1.2 binary upgrade and rollback (`non_rollback_compatible_v2_rows = 0`); (`R-218`, `R-225`) complete material-field direct `SaleId` replay validation (`ExistingSaleMatchesRequestAsync`: quotation empty-line rejection, lock-free `TryGetDefaultDueDateAsync` omitted manual Utang due-date check, Walk-In `DisplayNameSnapshot` parity, `ManualGCash | BankTransfer | ManualMaya | Check` reference parity, discounts, overrides, B2B buyer identity -> `409 pos.sale.id_payload_mismatch`) and B6 HTTP `200 OK` (`replayed`) semantics; (`R-219`) concurrency-safe EF Core `SAVEPOINT` customer/supplier branch access grants; (`R-220`) inherited `PosShiftIntegrationSupport.EnsureRegisterAsync` test-helper note; (`R-221`) multi-replica pool sizing note.
  - **Verification:** Release build `0` errors (`96` existing warnings, `0` `SQLitePCLRaw` advisories); full 12-project `ExItS.slnx` suite **`5,317 / 5,317` passed, `0` failed, `0` skipped** (`POS.IntegrationTests` `568/568`, `Platform.IntegrationTests` `460/460` on Testcontainers PG18; `M312_INDEPENDENT_ACCEPTANCE.md` **PASS**). Live 3-stage Pre-M3.1 (`e6404aaea7`) <-> M-3.1.2 binary upgrade/rollback + PostgreSQL 18.4 (`max_connections = 100`) smoke (`S1`, `S3`, `S6a`, `S9`): `0` HTTP `500`s, `0` `53300` exhaustion, `0` `40P01` deadlocks, peak `aggConn = 51 / 97` (`plat=2, pos=49`), `200 OK` upgrade & rollback replays, `409` tamper rejections, and **`0` discrepancies across all 8 financial ledger conservation invariants (`208` live smoke sales + `8,600` M-3.1.1 benchmark sales)**. Disposable stack torn down cleanly. See [M-3.1.2 report](docs/reports/STAGE-M31-pos-checkout-concurrency-reliability.md).
- Stage B6.2 controlled integration onto `integration/b6-storage` (2026-12-23, owner-authorized integration into `integration/b6-storage` **only**; **`main` untouched at `b2f4a8fc4`; Stage B6 NOT closed, awaiting B6.2 independent acceptance**):
  - **Merges & conflict resolution:** from baseline `e6404aaea7`, merged accepted backend `fix/m3-pos-checkout-concurrency` (`f67aadbce`, `M312_INDEPENDENT_ACCEPTANCE.md` **PASS**) first at `93a8bffb2`, then accepted frontend `fix/b613-checkout-isolation` (`a4b56771f`, `B616_INDEPENDENT_ACCEPTANCE.md` **PASS**) second at `dd32f36ec`. Zero runtime/test/guard files overlapped; only `PROJECT_STATE.md` and `docs/risks-and-issues.md` (`R-199..R-215` + `R-216..R-225`, `R-207` closed on `integration/b6-storage`) required documentation reconciliation. Byte-for-byte code parity verified against both accepted sources; Platform `102` / POS `148` migrations and frontend dependencies unchanged; `0` `Maui`/`Sqlite`/`SQLitePCLRaw` packages in `ExItS.slnx` while active PWA offline engines (`src/offline/db.ts`, `outbox-processor.ts`, `checkout-recovery-journal.ts`) and `ExItS.PinoyBusinessPOS.ApiClient` HTTP contracts remain intact.
  - **Integrated verification:** `ExItS.slnx` Release build `0` errors (`96` existing warnings); `ExItS.ArchitectureTests` `235/235` (`MauiDecommissionArchitectureTests` `3/3`, `SourceTreeStructureArchitectureTests`); all 10 unit/contract/deployment `.NET` projects `4,289/4,289` passed + targeted Testcontainers PG18 integration suites (`POS` `29/29`, `Platform` `23/23`); Business POS Web `typecheck`, `build`, `test:pwa`, `verify:bundle`, targeted Vitest `70/70` files (`534/534` tests), and mocked B6 Playwright `58/58`; Pinoy One Web `typecheck`, `guard:boundaries`, `build`, `test:pwa`, `guard:bundle`, and targeted B6 Vitest `9/9` files (`46/46` tests); disposable PostgreSQL 18 (`max_connections=100`) + integrated Release APIs + active-SW Production PWA live E2E `7/7` (`b615-real-acceptance` `4/4` + `b616-real-acceptance` `3/3`) and `c=25` simultaneous checkout burst (`25/25` `201`, `0` `5xx`, peak `31/97` connections, `non_rollback_v2_rows = 0`, `0` ledger discrepancies across all 8 SQL conservation invariants). All disposable containers, processes, ports and temp credentials released (`B62_STACK_CLAIM.txt` `STATUS: RELEASED`). See [B6 report](docs/reports/STAGE-B6-storage-isolation.md#b62--controlled-integration-onto-integrationb6-storage-2026-12-23).
  - **Evidence:** recovery unit tests 93/93 (294/294 for checkout, storage, PWA and offline folders); mocked browser 16/16; disposable PostgreSQL stack with real APIs: lost response → one sale and one `SaleDeduction -1`, and a changed cart with an earlier sale recorded → earlier sale shown, no paid receipt, still one deduction; `-B6Storage` 3/3; Pinoy One live 12/12 including buyer storefront → checkout → seller fulfilment on Business → Consumer status; B4+B5 Business and handoff 10 passed. Inherited failures compared with baseline `7e2dc95f1`: Business Vitest 70 failed in both (identical names), Playwright 9 identical (R-182). The stack was torn down and Local Validation, 2030, 5177 and 5178 were never touched.
- Stage B6.3 independent acceptance (2026-12-23, `integration/b6-storage` `e9fd232585`): **PASS** (`B63_INDEPENDENT_ACCEPTANCE.md`). Two low hygiene notes remained: B63-OBS-01 historical risk IDs/status, and B63-OBS-02 unused MAUI callback/deploy leftovers.
- Stage B6.4 final main integration (2026-12-23, owner-authorized): hygiene commit `07c59f002` resolved B63-OBS-01/02 without runtime behavior change; `main` fast-forwarded from `b2f4a8fc4` to `07c59f002`. Main verification: Release build 0 errors; ArchitectureTests 235/235 after removing leftover gitignored LocalStore `bin`/`obj`; ExternalAuth 10/10; Deployment 38/38; POS concurrency unit 11/11; Platform integration 26/26; POS integration 33/33; Business POS Web typecheck/build/PWA/bundle PASS; targeted Vitest 71 files / 538 tests; mocked Playwright 58/58; Pinoy One typecheck/boundaries/build/PWA/bundle PASS; B6 Vitest 9/9 files / 46 tests; live disposable PostgreSQL 18.4 PWA smoke 7/7 with active Service Worker; SQL conservation 43 sales / 43 distinct ids / 43 `SaleDeduction` / 0 duplicate sale numbers / 0 negative stock / 0 unattributed sales / 0 Utang credit mismatches / `non_rollback_v2_rows = 0`. Disposable stack torn down.
- Stage B6 formal closure (2026-12-23): B6.4 independent acceptance **PASS** on `ab2cb4c0f` (`B64_INDEPENDENT_ACCEPTANCE.md`; 0 Critical/High/Medium; `B64-OBS-01` low historical naming leftover). Owner authorized formal B6 closure. Docs `55bb90189`. Inherited test debt remains: Business Vitest 69 in 26 files, Pinoy One Vitest 19 in 12 files, combined-client `org-ehg-isolation` 2 tests, stale Playwright `R-182`/`R-193`. Open operational risks remain, including `R-153`, `R-155`, `R-170`, `R-174`, `R-178`, `R-180`, `R-181`, `R-203`, `R-221`, `R-226`, `R-227`, `R-228`. B7 architecture planning authorized; implementation not started. Architecture deliverable: `B7_CONSUMER_DB_ARCHITECTURE.md`.
- ExItS Premium retirement (2026-12-21, now on `main`): the obsolete standalone Premium design playground (`src/ExItS.Premium`, 209 tracked files, port 5180) had no project, import, launcher, CI, deployment or runtime dependants and was removed; it is recoverable from `1fd074ebd`. New guard `SourceTreeStructureArchitectureTests` limits `src/` to Platform, Consumer, Products and Shared. Release build 0 errors (102 unique warnings, unchanged); ArchitectureTests 232/232; Pinoy One, Business POS Web and Platform Admin typecheck and build pass with their guards. No backend runtime code changed.
- A runtime profile upload remains in git history at `183201772` (untracked in `d9df2ee7c`; history not rewritten).
- 2030 Personal is ahead of 5178 Personal on several routes and UI libraries. 5178 has Stage 1.2 isolation and Stage 2A.1 playground work that 2030 HEAD does not.
- Portfolio is not Production-ready. Historical phase closeouts remain as previously recorded.
- Local Validation Admin default remains documented as **8095**; the running container was observed on **8090**. Do not change ports without authorization.
- Port **5177** is currently served by Docker `react-pos`. Stage B0/B1 did not change runtime bindings.
- Full `ExItS.slnx` Release tests on 2026-12-20 (Stage A1): **370 failed**, 4846 passed, 5216 total. Superseded by the B2 final closure and the B3 regression above.
- Historical P19 / user-creation-flow wording about multi-employer staff logins is reconciled in B0 docs. Current runtime still blocks inviting or accepting a person who is already staff of another organization.
- Agent 2 B1 Consumer checkpoint was validated: timestamp `2026-12-20T14:10:02+03:00`, 2030 HEAD `aef2d3b69`, recovery checkpoint `c30bbe170`. Isolated recovery tests were reported 43/43 passed. Runtime was not re-walked.
- 2030 dirty tree still includes uncommitted Personal reminder-sheet, cart, and sidenav work. The recoverable snapshot is external. Do not clean 2030 to match it.

## Latest checkpoints

| Checkpoint | Hash / note |
|---|---|
| Stage 1.2 visual architecture on `main` | `b5900568d` |
| Stage 2A.1 playground modernization | `1143c06b1` |
| Canonical environment map and 5177 guard | `1cab12e6c` |
| Stage A1 discovery and documentation | `f49213786` |
| Stage A1 hash record | `69e5a4cd7` |
| 2030 HEAD inspected | `aef2d3b69` (`feat/exits-shadcn-ui`) |
| Cursor reporting rule | `fb34b27e9` |
| Stage A2 design | `f02fa532f` |
| Stage A2 hash record | `f4eb9887b` |
| Stage A2 hash-record follow-up / B0 inspected HEAD | `61b241b1d` |
| 2030 B1 recovery checkpoint | `c30bbe170` (external recovery repo only) |
| Stage B0/B1 documentation | `37541cbdf` |
| Stage B0/B1 hash record | `eb0d1b8a8` |
| Stage B2 investigation HEAD inspected | `e3a89e43d` |
| Stage B2 documentation | `9550cf195` |
| Stage B2 corrective implementation (R1–R6) | `2313637da`, `057d2d8ed` |
| Stage B2 git privacy cleanup (P1) | `d9df2ee7c` |
| Stage B2 final corrective closure | `b958173e1`, `2b334b648`, `d2bd3d046`, `b4117bad4`, `cf9373e62` ([B2 report](docs/reports/STAGE-B2-database-schema-and-api-reconciliation.md#final-corrective-closure-2026-12-21)) |
| Stage B2 payment closure (R-148) | `a7d469bb4`, `e99fc7184` |
| Stage B3 session isolation (A2-D10) | `7267e3e82`, `c4f1c6831`, `2322bf5cc`, `d63608f5b` ([B3 report](docs/reports/STAGE-B3-session-and-authentication-isolation.md)) |
| Stage B2.1 database governance (Agent 2 patches 01, 03, docs 04) | `2a3627b39`, `e2eb0ac84`, `948aae8e5` |
| Stage B3 documentation | `25c15390d` |
| Stage B5 Business POS Web (branch `feat/b5-pos-web`, merged via `integration/b4-b5`) | `60e475333`, `3120f7692`, `2c52b8c71`, `f4aaab090` ([B5 report](docs/reports/STAGE-B5-pinoy-business-pos-application.md)) |
| Stage B5 documentation | `a78fdeab2` |
| Stage B4+B5 integration merges (branch `integration/b4-b5`) | B5 `572336ab4`, B4 `272868f97`, Consumer corrections `e0ac7f0a5` |
| Stage B4+B5 Business correction, tooling and acceptance | `e4f4b599e`, `ec3dc06c1`, `a1171c456`, `9706eb193`, `4b30d5056`, `770e9e8d1` ([integration report](docs/reports/STAGE-B4-B5-integration.md)) |
| Stage B4+B5 documentation | `3627a8b83`, `49531ab89`, `537808e4d` |
| ExItS Premium playground retirement and `src/` structure guard (`integration/b4-b5`) | `1cc9c3dc7` (playground recoverable from `1fd074ebd`) |
| B4+B5 final corrective pass (`integration/b4-b5`) | R-176 `747b36816`, R-174 `799984a79` and `a2a5dd057`, Agent 2 merge `bbf9756dc` (R-173 `b6573320e`, R-177 `7253f31a1`, Consumer rule `78f54d75f`), docs `6ad65a681` |
| **B4+B5 merged into `main`** (fast-forward, 2026-12-22) | `fae14864f` (previous `main` `52aaea41f`) |
| Stage B6 Business POS (`feat/b6-pos-storage`) | `a06c2446c`, `44d659dfa`, `f3dc14816` |
| Stage B6 Pinoy One (`feat/b6-consumer-storage`, Agent 2) | `972c53914`, `690b5b774`, `ee4ef5a1a`, `1daecbcce` |
| Stage B6 integration (`integration/b6-storage`, not merged into `main`) | merges `43885a343` (Business), `c76632f01` (Consumer); acceptance `90c3cdcd7`; docs `d4bdade0a`; B6.1 fix `b1c782a2d`, B6.1 docs `f24915750`; B6.1.1 fix `3a331766c`, B6.1.1 docs `46d3fc65a`; B6.1.2 fix `03d4a4328`, B6.1.2 docs `ad3c14439` |
| B6.1.3–B6.1.6 PWA financial integrity (`fix/b613-checkout-isolation`, integrated into `integration/b6-storage`, not merged into `main`) | B6.1.3 fix `1f82c3f72`, docs `9129579bc`; B6.1.4 fix `0c88ca0d4`, docs `ba57eef60`; B6.1.5 fix `478b73bd5`, docs `6e517a91c`; B6.1.6 fix `1ddbda80a`, docs `a4b56771f` ([B6 report](docs/reports/STAGE-B6-storage-isolation.md#b616--final-pwa-financial-integrity-remediation-2026-12-23)) |
| Stage M-3.1 + M-3.1.1 POS checkout concurrency & acceptance hardening (`fix/m3-pos-checkout-concurrency`, integrated into `integration/b6-storage`, not merged into `main`) | M-3.1 `8fad3087c`, docs `75f47cb8b`; M-3.1.1 `7124b0fa1`, docs `a0b8a7d2a` |
| Stage M-3.1.2 legacy `.NET MAUI` decommissioning & backend contract remediation (`fix/m3-pos-checkout-concurrency`, integrated into `integration/b6-storage`, not merged into `main`) | Part A MAUI decommissioning `201dacbf8f`; Part B backend remediation `208982338b`; docs `e26f3c928`, hash record `f67aadbce` ([M-3.1.2 report](docs/reports/STAGE-M31-pos-checkout-concurrency-reliability.md), [MAUI Decommission Report](docs/reports/MAUI_DECOMMISSION_REPORT.md)) |
| Stage B6.2 controlled integration (`integration/b6-storage`, later independently accepted in B6.3) | baseline `e6404aaea7`; backend merge `93a8bffb2` (`f67aadbce`); frontend merge `dd32f36ec` (`a4b56771f`); docs `127bd3f3b` ([B6 report](docs/reports/STAGE-B6-storage-isolation.md#b62--controlled-integration-onto-integrationb6-storage-2026-12-23)) |
| Stage B6.3 independent acceptance of `integration/b6-storage` | **PASS** on `e9fd232585` (`B63_INDEPENDENT_ACCEPTANCE.md`) |
| Stage B6.4 hygiene, `main` fast-forward, and B6.4 verification | hygiene `07c59f002`; `main` fast-forwarded from `b2f4a8fc4` to `07c59f002`; docs `e6b013a1f`; hash record `ab2cb4c0f` ([B6 report](docs/reports/STAGE-B6-storage-isolation.md#b64--final-main-integration-2026-12-23)) |
| Stage B6.4 independent acceptance and formal B6 closure | **PASS** on `ab2cb4c0f` (`B64_INDEPENDENT_ACCEPTANCE.md`); B6 formally closed 2026-12-23; docs `55bb90189` |
| Stage B7.1 Consumer database foundation (`feat/b7-consumer-foundation`, not merged) | feature `24882d038`; docs `6d1a91358`; checkpoint `313b0778e`; independent acceptance **FAIL** |
| Stage B7.1.1 Consumer foundation remediation (merged into `main`) | `63a6df7aa`; docs `9535b4adb`; merged into `main` at `580e33db7` |
| Stage B7.3 Dedicated Consumer API (`feat/b73-consumer-api`, not merged) | feature `b173978d6`; docs `990a40b6b`; independent acceptance **FAIL** (`B73_INDEPENDENT_ACCEPTANCE.md`) |
| Stage B7.3.1 Consumer API acceptance remediation (`feat/b73-consumer-api`, not merged) | `7ce1be31c`, docs `a7d40ff31` (`C1`, `H4` accepted; `H1`–`H3`, `H5`, `M1` open per `B731_INDEPENDENT_ACCEPTANCE.md`) |
| Stage B7.3.2A Consumer authentication, security & identity hardening (`fix/b732-consumer-security`, integrated into `integration/b732-consumer-hardening`) | feature `c5364ec79`, docs `72477b918` (`H1`–`H3`, `H5` remediated; S2S identity/org/public-ID contracts + Stage B3 host/session/CSRF/proxy isolation; [B7.3 report](docs/reports/STAGE-B73-consumer-api.md)) |
| Stage B7.3.2B Consumer persistence, photos, contact uniqueness & parity (`fix/b732-consumer-persistence`, integrated into `integration/b732-consumer-hardening`) | feature `fbf8be14f`, docs `b63d5b563` (`H5`, `M1` remediated; authoritative profile identity + durable PostgreSQL photos + normalized active-email contact uniqueness; [B7.3 report](docs/reports/STAGE-B73-consumer-api.md)) |
| Stage B7.3.2C Consolidated Consumer security & persistence hardening (`integration/b732-consumer-hardening`, not merged) | B7.3.2A merge `d3ba7c137` (`72477b918`), B7.3.2B+B7.3.2C semantic consolidation merge `e96272408` (`b63d5b563`), docs `04ee12f93`; independent acceptance (`B732_INDEPENDENT_ACCEPTANCE.md`): `C1`, `H2`, `H4`, `H5`, `M1` **PASS**; `B732-H1-01`, `B732-H1-02`, `B732-H3-01` **FAIL** |
| Stage B7.3.2D Final targeted Consumer security remediation (`integration/b732-consumer-hardening`, not merged) | feature `6fe693cf0`; docs `1dc99d18d`; independent acceptance **PASS** (`B732D_INDEPENDENT_ACCEPTANCE.md`) ([B7.3 report](docs/reports/STAGE-B73-consumer-api.md)) |
| Stage B7.4 / B7.4.1 Consumer financial workflows (`feat/b74-consumer-workflows`, not merged) | `27b837a0c`; independent acceptance **PASS** (`B741_INDEPENDENT_ACCEPTANCE.md`) |
| Stage B7.5 Combined Consumer API and financial workflows (`integration/b75-consumer-combined`, not merged) | merge `6ee1a4c79`; implementation `6904d3242`; combined architecture awaits independent acceptance ([B7.5 report](docs/reports/STAGE-B75-consumer-combined.md)) |

## Canonical documents

- [Stage M-3.1 / M-3.1.1 / M-3.1.2 POS checkout concurrency & contract remediation report](docs/reports/STAGE-M31-pos-checkout-concurrency-reliability.md)
- [Stage M-3.1.2 Legacy `.NET MAUI` Decommissioning Report](docs/reports/MAUI_DECOMMISSION_REPORT.md)
- [Stage B7.1 Consumer database foundation](docs/architecture/stage-b7-consumer-database-foundation.md)
- [Stage B7.1.1 remediation report](docs/reports/STAGE-B711-consumer-foundation-remediation.md)
- [Stage B6 report](docs/reports/STAGE-B6-storage-isolation.md)
- [Stage B6 Business POS storage isolation](docs/architecture/stage-b6-pos-storage-isolation.md)
- [B6 Pinoy One storage and PWA](src/Consumer/PinoyOne/ExItS.PinoyOne.Web/docs/b6-consumer-storage-and-pwa.md)
- [B6 checkout recovery runbook](docs/runbooks/b6-checkout-recovery.md)
- [Stage B4+B5 integration report](docs/reports/STAGE-B4-B5-integration.md)
- [B4+B5 integration and rollback runbook](docs/runbooks/b4-b5-integration.md)
- [Stage B4 Pinoy One Consumer application](docs/architecture/stage-b4-pinoy-one-consumer-application.md)
- [Stage B4 report](docs/reports/STAGE-B4-pinoy-one-consumer-application.md)
- [Stage B5 Pinoy Business POS application](docs/architecture/stage-b5-pinoy-business-pos-application.md)
- [Stage B5 report](docs/reports/STAGE-B5-pinoy-business-pos-application.md)
- [Stage B3 session and authentication isolation](docs/architecture/stage-b3-session-and-authentication-isolation.md)
- [Stage B3 report](docs/reports/STAGE-B3-session-and-authentication-isolation.md)
- [Database architecture standard](docs/architecture/DATABASE_ARCHITECTURE_STANDARD.md)
- [Stage B2 schema comparison](docs/architecture/stage-b2-schema-comparison.md)
- [Stage B2 API contract inventory](docs/architecture/stage-b2-api-contract-inventory.md)
- [Stage B2 remediation plan](docs/architecture/stage-b2-remediation-plan.md)
- [Stage B2 report](docs/reports/STAGE-B2-database-schema-and-api-reconciliation.md)
- [Stage B0/B1 authorization and business baseline](docs/architecture/stage-b0-b1-authorization-and-business-baseline.md)
- [Stage B0/B1 report](docs/reports/STAGE-B0-B1-architecture-authorization-and-business-baseline.md)
- [Stage A2 architecture design](docs/architecture/stage-a2-enterprise-architecture-and-migration-design.md)
- [Stage A2 decision register](docs/architecture/stage-a2-decision-register.md)
- [Migration roadmap Stages A–E](docs/architecture/stage-a-to-e-migration-roadmap.md)
- [Application ownership and dependencies](docs/architecture/application-ownership-and-dependency-boundaries.md)
- [Session handoff](docs/architecture/session-handoff.md)
- [Stage A1 report](docs/reports/STAGE-A1-enterprise-architecture-discovery.md)
- [Stage A2 report](docs/reports/STAGE-A2-enterprise-architecture-and-migration-design.md)
- [Stage B7.3 Consumer API](docs/architecture/stage-b73-consumer-api.md)
- [Stage B7.3 report](docs/reports/STAGE-B73-consumer-api.md)
- [Stage B7.5 combined Consumer architecture](docs/architecture/stage-b75-consumer-combined.md)
- [Stage B7.5 report](docs/reports/STAGE-B75-consumer-combined.md)
- [B7.5 cutover preparation](docs/runbooks/b75-consumer-combined-cutover-prep.md)
- [Development environments](docs/development-environments.md)
- [Identity model](.cursor/rules/exits-identity-model.mdc)
- [PRODUCT.md](PRODUCT.md)
- [AGENTS.md](AGENTS.md)
