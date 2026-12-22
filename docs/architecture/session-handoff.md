# Session handoff

[Project state](../../PROJECT_STATE.md)

Future sessions start at [`PROJECT_STATE.md`](../../PROJECT_STATE.md). This page records Stage A and Stage B handoff facts that do not belong in every later status update.

## B6 storage isolation handoff (2026-12-22)

- Owner authorized B6 implementation, verification, documentation and feature-branch pushes; not the `main` merge. Coordination files are in `C:\Users\speed\Desktop\ExItS-B6-Handoff\`.
- **Agent 1 (Business):** `feat/b6-pos-storage` (`a06c2446c`, `44d659dfa`, `f3dc14816`): exact PWA cache ownership, scoped cleanup, storage inventory and health, fail-closed offline database versioning, crash-safe online checkout.
- **Agent 2 (Consumer):** `feat/b6-consumer-storage` (`972c53914`, `690b5b774`, `ee4ef5a1a`, `1daecbcce`): `pinoy-one.` storage namespace, account isolation, Pinoy One PWA ownership.
- **Integration:** `integration/b6-storage` (merges `43885a343`, `c76632f01`; acceptance `90c3cdcd7`). Not merged into `main`. Evidence in the [B6 report](../reports/STAGE-B6-storage-isolation.md).
- **Next:** owner acceptance and an authorized `main` merge. B7 and B8 are not authorized.

## B4+B5 main merge and architecture checkpoint (2026-12-22)

- Owner authorized the merge. `main` was fast-forwarded `52aaea41f..fae14864f` (the verified `integration/b4-b5` head) and pushed normally. No feature branch or worktree was deleted.
- **Architecture now on `main`:** `src/` has four roots: `Platform/`, `Consumer/`, `Products/` and `Shared/`.
  - Independent Consumer: Pinoy One `src/Consumer/PinoyOne/ExItS.PinoyOne.Web`, temporary development port 2130.
  - Independent Business: `src/Products/PinoyBusinessPOS/ExItS.PinoyBusinessPOS.Web`, port 2031.
  - Platform Admin: `src/Platform/ExItS.Platform.Admin.Web`, port 5195.
  - Legacy combined client: `ExItS.PinoyBusinessPOS.React`, ports 5178 and 5177. It remains the rollback path.
  - Protected legacy Consumer: 2030, in the `ExItS-Shadcn` worktree. It was not touched.
- **Not done:** database separation (B7, optional), offline isolation (B6), production hosts and cutover, and retirement of the combined clients (B8).
- **Evidence:**
  - Application code is identical to `bbf9756dc`, so the 5379/5379 regression stands.
  - On `main`: Release build 0 errors; ArchitectureTests 232/232; both frontends pass typecheck, build and their guards.
  - Inherited Vitest failures are unchanged: 69 Business, 19 Pinoy One.
- Fast-local services from this worktree (5288, 5290, 5178, 5195) kept running. `dotnet watch` reloaded the merged APIs, and both stayed healthy.
- **Next:** B6 (PWA, IndexedDB and offline isolation) is the next planned phase. It needs explicit owner authorization; do not start B6 or B7 without it.

## B4+B5 final corrective pass handoff (2026-12-21)

- Branch `integration/b4-b5` from `9e7207dd4`, owner-authorized. Not merged to `main`. Coordination files are in `C:\Users\speed\Desktop\ExItS-B45-Handoff\corrective\`.
- **Agent 1 (R-176):** `747b36816`. The isolated stack declares a verified `DisposableDatabase` (labelled container, generated marker, owner), and the `127.1` workaround is gone. Use `-EnforceDeviceAuthorization` on `pos` for enforcement tests.
- **Agent 1 (R-174):** `799984a79`, with tests in `a2a5dd057`. Device authorization forwards the caller's Platform session only. Run `Invoke-B45Acceptance.ps1 -DeviceEnforcement enabled|disabled`.
- **Agent 2 (R-173, R-177, Consumer rule):** `fix/b45-platform-corrections` `78f54d75f` was merged as `bbf9756dc`.
- **Verification:**
  - Full regression 5379/5379.
  - Cross-application acceptance on a fresh stack: Business 7/7, cross-app 3/3, Pinoy One live 6/6.
  - Device enforcement on and off both pass.
  - The stack was torn down afterwards; 2030, 5178 and Local Validation were not touched.
- **Gotcha:** start Platform once per isolated stack. A restart re-runs the Local Validation `Full` seed reconcile, which revokes the fixture owner's membership.
- **Next (at the time):** owner review and an authorized merge into `main`. The merge was done on 2026-12-22 (see above).

## ExItS Premium retirement and source structure handoff (2026-12-21)

- Branch `integration/b4-b5` from `1fd074ebd`, owner-authorized. Not merged to `main`.
- Removed the obsolete Premium design playground `src/ExItS.Premium/ExItS.Premium.Web` (`exits-premium-web`, port 5180). It had no dependants; recover it from Git history at `1fd074ebd` if ever needed.
- `src/` is now exactly `Platform/`, `Consumer/`, `Products/`, `Shared/` ([ownership and boundaries](application-ownership-and-dependency-boundaries.md#source-structure-standard)); `SourceTreeStructureArchitectureTests` enforces it and blocks the playground's recreation.
- Kept: Premium Balanced Personal styling, Pinoy One Design Studio, Business UI Standards, design tokens, subscription tiers, the combined client.
- Commit: `1cc9c3dc7` (`chore(architecture): retire obsolete ExItS Premium playground`).
- Next: owner review and an authorized merge of `integration/b4-b5` into `main`.

## Stage B4+B5 integration handoff (2026-12-21)

- Base `main` `52aaea41f`. Branch `integration/b4-b5` in worktree `C:\Users\speed\Desktop\ExItS-B45-Integration`; pushed to `origin/integration/b4-b5` only, not merged. Report: [B4+B5 integration](../reports/STAGE-B4-B5-integration.md). Runbook: [b4-b5-integration](../runbooks/b4-b5-integration.md).
- Merged `feat/b5-pos-web` `f467dead1` (`572336ab4`), `feat/b4-pinoy-one-web` `c4e5aab1b` (`272868f97`) and Agent 2's `fix/b4-consumer-integration` `4f3e146bd` (`e0ac7f0a5`).
- Business correction: `?login=` staff prefill (`e4f4b599e`). Tooling and acceptance: `ec3dc06c1`, `a1171c456`, `9706eb193`, `4b30d5056`, `770e9e8d1`. Docs: `3627a8b83`, `49531ab89`, `537808e4d`.
- Real cross-application acceptance on a disposable stack (PostgreSQL 25571, Platform 6488, POS 6490, Business 2031, Pinoy One 2130): Business 7/7, cross-app 3/3, Pinoy One live 6/6. Stack torn down afterwards; 2030, 5178 and Local Validation untouched.
- Inherited failures only: Business Vitest 69, Pinoy One Vitest 19, Business mocked `auth-session` happy path.
- Open at the time: R-173, R-174, R-177 (closed by the final corrective pass above); cutover R-153/R-155/R-170. Next: owner review and an authorized merge into `main`. Do not start B6 or B7.

## Stage B5 Pinoy Business POS application handoff (2026-12-21)

- Base `main` `52aaea41f`. Branch `feat/b5-pos-web` in worktree `C:\Users\speed\Desktop\ExItS-B5-POS`; pushed to `origin/feat/b5-pos-web` only, not merged. Agent 2 owns the B4 Consumer package in parallel.
- New package `src/Products/PinoyBusinessPOS/ExItS.PinoyBusinessPOS.Web`; dev URL `http://pos.exits.localhost:2031`. Design: [B5](stage-b5-pinoy-business-pos-application.md). Report: [B5 report](../reports/STAGE-B5-pinoy-business-pos-application.md).
- Pinoy One handoff uses `VITE_PINOY_ONE_ORIGIN` (dev `http://one.exits.localhost:2130`) and the existing web-handoff ticket contract; it ensures a Personal account profile first.
- Isolated Business sessions need `ExItSApplicationHosts__Business__0=pos.exits.localhost` on **both** the Platform and POS APIs (R-170). Fast-local and Local Validation launchers were not changed.
- Authenticated E2E ran on a disposable stack (PostgreSQL 25561, Platform 6388, POS 6390, Web 2031), all torn down. LV databases 15533/15534, 2030 and 5178 untouched.
- Commits: `60e475333` (package), `3120f7692` (Playwright), `2c52b8c71` (architecture guards), `f4aaab090` (Cursor rule), `a78fdeab2` (docs).
- Next: owner review, integration with B4, then B6 only if authorized.

## Stage B3 session isolation and B2 payment closure handoff (2026-12-21)

- Base `main` `7352d950f`. Owner authorized the B2 payment closure, B3 (A2-D10) and governance integration.
- B2 payment closure: online GCash and Card stay Coming Soon with or without a branch; Manual GCash unchanged; P29 and 02C-H1 proofs use a test-only availability fixture (`a7d469bb4`, `e99fc7184`). R-148 closed.
- B3: application-bound sessions (`consumer.` / `business.` / `admin.` token prefix, claim `exits_application`), `ExItSApplicationHosts` exact-host registry, host-only application cookies, foreign-cookie dropping, application-scoped antiforgery, profile-bound login, target-bound handoff, Business-only organization grants, Admin-only platform permissions (`7267e3e82`, `c4f1c6831`, `2322bf5cc`, `d63608f5b`). Design: [B3](stage-b3-session-and-authentication-isolation.md).
- Compatibility: unconfigured hosts stay legacy; 2030, 5178, 5177, 5195 and Local Validation set no isolation configuration.
- Real-browser verification on temporary `consumer|business|admin.exits-b3.localhost` hosts (Vite 6230 → API 6288 → disposable PostgreSQL 25541), synthetic identities, all torn down.
- Agent 2 governance: patches 01 and 03 plus docs 04 integrated (`2a3627b39`, `e2eb0ac84`, `948aae8e5`); runtime patch 02 not applied.
- Regression: **5313 passed / 0 failed / 0 skipped / 0 unexecuted** of 5313 discovered (12 projects; Platform integration 449, POS integration 546). Release build 0 errors / 102 warnings, none from changed files. An earlier attempt that inherited temporary-server environment variables was discarded and rerun in a clean environment.
- Next: B4 / B5 only with owner authorization. Do not start B6 or B7. Configure production hosts and per-application OAuth callbacks (R-153, R-155) at cutover.

## Stage B2 final corrective closure handoff (2026-12-21)

- Base `main` `d9df2ee7c` (P1 git hygiene: runtime profile upload untracked; residual history at `183201772`).
- Full isolated regression with unique-identity coverage: **5230 passed / 1 failed / 0 skipped / 0 unexecuted** of 5231. BackupRestore 14/14. Platform migrations 102, POS 148.
- Product fixes: plan `MaxAreas = 0` persistence (`b958173e1`); connected purchase-order selling-price pricing (`2b334b648`). Test commits `d2bd3d046`, `b4117bad4`, `cf9373e62`.
- Tests realigned with current contracts (branch scope, credit approval actor, storefront customer, ingredient opening stock, Pro/Pro+ paid checkout, Production secrets via `UseSetting`, single-employer policy, contact soft-delete use cases, product-wide trial isolation).
- Remaining failure: `BranchInventory02CH1ProofIntegrationTests.MICA_FULL_API_E2E_…` (`pos.payment_method.not_entitled`) — owner payment-policy decision (R-148).
- Policy questions: [B2 report](../reports/STAGE-B2-database-schema-and-api-reconciliation.md#policy-questions-for-the-owner).
- Protected 2030 and LV databases untouched. Do not start B3 or B7 without owner authorization and A2-D10.

## Stage B2 R1–R6 handoff (2026-12-21)

- Workstream: Stage B2 corrective implementation R1–R6 on `main` (from checkpoint `9550cf195`).
- R1: Ported `20261130120000_AddPersonalUtangTransactionDate` and `20261130140000_AddPersonalContactSoftDelete` from read-only 2030 (`aef2d3b69`). Platform now has **102** unique migration IDs matching 2030/LV; POS retains **148**. Verified on disposable PostgreSQL (`PersonalMigrationReconciliationTests` 4/4, `PersonalUtangDomainTests` 27/27). Existing `ux_personal_contacts_owner_active_email` preserved; soft-delete uniqueness policy remains an owner decision.
- R2: Fixed `SyncMb2PartyAccessAndSetupProgress.Down` (`pk_supplier_branch_access` / `pk_customer_branch_access` multi-`grant_source` collapse) and isolated POS migration rollback tests from shared `PosPostgreSqlFixture`. Verified `SyncMb2PartyAccessDownMigrationTests` and `AddPosSaleReturnsMigrationTests`.
- R3: Converted H2/H3 historical migration seeds (`HistoricalPosProductSeed`) to schema-compatible SQL inserts; H2/H3 migration tests pass.
- R4: Fixed missing `products.scope` and commercial discount reconciliation columns in BackupRestore and P29 WP11/WP13 seeds; `ExItS.BackupRestore.Tests` **14/14 passed**.
- R5: Updated verified outdated assertions (cookie policy, linked-customer DTO, cash-count default, POS security guard config, ManualGCash initial status/reference, MVP plan count, PayMongo webhook guard, Growth/Starter entitlements). Preserved single-employer-per-product runtime and left policy/product conflicts documented.
- R6: Release build `ExItS.slnx` succeeded (0 errors, 20 pre-existing package warnings). Observed regression: 85 failed / 4746 passed / 4831 executed (plus 4/4 R1 and 10/10 R2/R3/R4 targeted runs; `--blame-hang-timeout` truncated remaining integration tests in the sequential runs). Zero `CreateProduct` 500, `pk_supplier_branch_access`, `23514`, `42703`, or `products.scope` failures.
- Agent 2 B2.1 database governance handoff reviewed at `C:\Users\speed\Desktop\ExItS-B2-Handoff\database-governance.md` (read-only; proposed standards/rules external and not installed).
- Protected 2030 untouched; Local Validation databases (`15533`/`15534`) untouched. Do not start B3 or B7 without owner authorization and A2-D10.

## Stage B2 handoff (2026-12-20)

- Workstream: Stage B2 investigation, contract freeze, and isolated verification only.
- Canonical: [schema comparison](stage-b2-schema-comparison.md), [API inventory](stage-b2-api-contract-inventory.md), [remediation](stage-b2-remediation-plan.md), [report](../reports/STAGE-B2-database-schema-and-api-reconciliation.md).
- Platform migration IDs: `main` 100, 2030/LV 102. Missing from `main`: `20261130120000_AddPersonalUtangTransactionDate`, `20261130140000_AddPersonalContactSoftDelete`.
- POS migration IDs: 148 on `main`, 2030, and LV. A2 POS 147 was a counting error.
- No schema, record, 2030, port, or application change. Failures were not waived.
- B2 POS INT 321/533 and Platform INT 14/420 reproduced on Testcontainers. Do not target 15533/15534.
- Do not start B3 or B7. A2-D10 remains pending. Schema reconciliation remains blocked pending owner decision.
- Protected: `ExItS-Shadcn` port 2030. Agent 1 did not commit or push it. Agent 2 visual verification is independent.

## Stage B0–B1 handoff (2026-12-20)

- Workstream: Stage B architecture migration. B0 and B1 only.
- Completed: B0 authorization freeze; Pinoy One employment lifecycle documentation; `main` / 5178 POS preservation matrix.
- Agent 1 external ready file: `C:\Users\speed\Desktop\ExItS-B1-Handoff\b0-ready.md`.
- Agent 2 Consumer checkpoint validated: `C:\Users\speed\Desktop\ExItS-B1-Handoff\consumer-checkpoint.md`, timestamp `2026-12-20T14:10:02+03:00`, 2030 HEAD `aef2d3b69`, recovery checkpoint `c30bbe170`.
- Recovery root: `C:\Users\speed\AppData\Local\ExItS\Recovery\2030-consumer-20261220-140354`. Original 2030 remains dirty and unchanged.
- Protected: `ExItS-Shadcn` port 2030. Agent 1 did not commit or push it.
- Recoverable `main` source checkpoint: `61b241b1d`.
- B2 was later authorized and recorded. Do not start B3, Consumer/POS split, port changes, database extraction, or UI migration from B0/B1 notes.
- Current employment runtime remains single active staff employer per product. Multiple employers is pending.
- Pending A2 implementation decisions remain pending: dedicated Consumer DB, Consumer API, cookie isolation, deployment separation.
- Pre-existing `org-ehg-isolation` failures and A1 **370** solution failures remain unresolved.
- Live Local Validation Platform schema is ahead of `main` by two Personal migrations present on 2030.
- Cookie scope is host-based. Ports do not isolate `.ExItS.Platform.Auth`.
- B0/B1 documentation checkpoint: `37541cbdf`. Hash record: `eb0d1b8a8`.
- Next recommended phase: owner review of B0/B1, then B2 only if authorized.

## Stage A2 handoff (2026-12-20)

- Workstream: Stage A architecture migration.
- Completed: A2 detailed design and documentation on `ExItS-SaaS` `main`. No application migration.
- Protected: `ExItS-Shadcn` port 2030. Not committed or pushed in A2.
- Stage A2 recorded Stage B as not started.
- Stage 2A.1 is complete on `main`. Stage 2A.2+ is paused.
- Pre-existing `org-ehg-isolation` failures remain.
- Live Local Validation Platform schema is ahead of `main` by two Personal migrations present on 2030.
- Cookie scope is host-based. Ports do not isolate `.ExItS.Platform.Auth`.
- Agent 2 handoff validated and incorporated: `C:\Users\speed\Desktop\ExItS-A2-Handoff\consumer-analysis.md`, timestamp `2026-12-20T13:49:34+03:00`, 2030 HEAD `aef2d3b69`.
- Do not checkpoint or clean the dirty 2030 worktree unless the owner authorizes it.
- A2 documentation checkpoint: `f02fa532f`. Reporting rule: `fb34b27e9`. Hash-record follow-up: `61b241b1d`.

## Stage A1 handoff (2026-12-20)

- Completed: A1 discovery and documentation on `main`.
- A1 checkpoint: `69e5a4cd7`.

Canonical details: [B0/B1 baseline](stage-b0-b1-authorization-and-business-baseline.md), [A2 design](stage-a2-enterprise-architecture-and-migration-design.md), [roadmap](stage-a-to-e-migration-roadmap.md), [parity](consumer-legacy-personal-feature-parity.md), [environments](../development-environments.md), [B0/B1 report](../reports/STAGE-B0-B1-architecture-authorization-and-business-baseline.md).
