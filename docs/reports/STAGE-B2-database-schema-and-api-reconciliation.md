# Stage B2 — Database schema and API reconciliation

| Field | Value |
|---|---|
| Status | Closed. Investigation, contract freeze, remediation, R1–R6, final regression closure and the payment closure (R-148) recorded. B3 was later authorized and implemented ([B3 report](STAGE-B3-session-and-authentication-isolation.md)). |
| Date | 2026-12-20 (investigation); 2026-12-21 (R1–R6 and final closure) |
| Workstream | Stage B — B2 investigation, planning, and isolated verification only |
| Authorization | Owner accepted B0/B1 and authorized B2 investigation, reconciliation planning, contract baselining, and isolated verification |
| Inspected `main` | `e3a89e43d` |
| Protected 2030 | HEAD `aef2d3b69`, dirty, read-only |
| Next phase | Superseded: owner approved A2-D10 and B3 is complete. Do not start B4, B5 or B7 from this report. |

## Delivered

- Schema comparison: [stage-b2-schema-comparison.md](../architecture/stage-b2-schema-comparison.md)
- API contract inventory: [stage-b2-api-contract-inventory.md](../architecture/stage-b2-api-contract-inventory.md)
- Remediation plan: [stage-b2-remediation-plan.md](../architecture/stage-b2-remediation-plan.md)

## Explicit exclusions

No application source or dependency changes. No 2030 mutation. No existing schema or record changes. No migration against LV or development databases. No volume reset. No port or running-service changes. No employment-rule changes. No application extraction or UI redesign. Failures were not waived.

## Database baseline

Platform unique migration IDs: `main` **100**, 2030 **102**, LV **102**. Missing from `main`: `20261130120000_AddPersonalUtangTransactionDate`, `20261130140000_AddPersonalContactSoftDelete`.

POS unique IDs: **148** on `main`, 2030, and LV. A2’s POS 147 was a counting error.

Live table names match snapshots: Platform 97, POS 127. POS has no `personal_*` tables. Platform has 21 `personal_*` tables and 39 Personal FKs.

`Program.cs` does not call `Migrate()`. Local Validation hosted services migrate only when enabled and not Production.

## API freeze

Published Platform and POS routes, auth, DTO ownership, and consumers are inventoried. Preserve current contracts. Version only if a later authorized split changes hosts or paths.

## Test evidence

Isolated Testcontainers only. LV 15533/15534 were not used as test targets.

The table below is the 2026-12-20 investigation baseline. Current results are in [Final corrective closure](#final-corrective-closure-2026-12-21).

| Suite | Result |
|---|---|
| Architecture | 11 failed / 211 passed / 222 |
| Platform unit | 4 failed / 1439 passed / 1443 |
| POS unit | 19 failed / 2364 passed / 2383 |
| EHG isolation | 2 failed / 3 passed / 5 |
| BackupRestore | 1 failed / 13 passed / 14 |
| Platform INT | 14 failed / 406 passed / 420 |
| POS INT | 321 failed / 212 passed / 533 |

POS INT signatures include 147 CreateProduct/API `InternalServerError`, 80 `ck_customer_orders_payment_confirmation` re-apply failures, 10 `pk_supplier_branch_access`, 5 missing `return_policy_returns_allowed` on historical schema, and 2 missing `scope` seeds.

## Backup / restore

Current backup tooling still dumps Platform and POS independently on disposable containers. The current-schema P29 WP14 drill fails because the POS seed omits required `products.scope`. Other BackupRestore tests passed. Production backup/restore remains unproven. LV dumps were not taken.

## Dependency warning

NU1903: SSH.NET 2024.2.0 via Testcontainers.PostgreSql 4.6.0 → Testcontainers 4.6.0. Advisories GHSA-mggc-4xg6-vcxf and GHSA-q939-rpr3-3284. Not upgraded in B2.

## Unresolved schema blockers

`main` Platform source/model is behind 2030 and live LV. Shared LV volumes already contain the extra Personal migrations. Owner must choose reconciliation before any persistence split or LV rebuild.

## Owner decisions still pending

Personal migration reconciliation; soft-delete uniqueness; A2-D05 Consumer DB; A2-D09 clean init vs extract; A2-D10 cookies; A2-D11 Consumer API host; later assertion updates; multiple employers.

## Final corrective closure (2026-12-21)

Base `main` `d9df2ee7c` (P1 git hygiene). Disposable Testcontainers PostgreSQL 18 only. LV 15533/15534 and protected 2030 were not touched.

### Regression method

- Release build of `ExItS.slnx`: 0 errors, 112 warnings (non-incremental). NU1903 SSH.NET and NU1510 remain; no package was upgraded.
- Ten single-pass test projects, then Platform and POS integration in non-overlapping 6-class batches with unique TRX files and a 5-minute hang timeout.
- Coverage verified by unique test identity against `dotnet test --list-tests` for every project.
- Platform integration batch 11 was rerun as the same 6-class batch after the trial-isolation fix below. All other batches are the original run.

### Totals

| Project | Discovered | Passed | Failed |
|---|---|---|---|
| Architecture | 228 | 228 | 0 |
| Platform unit | 1445 | 1445 | 0 |
| POS unit | 2383 | 2383 | 0 |
| POS ApiClient | 70 | 70 | 0 |
| BNPL unit | 70 | 70 | 0 |
| Loan unit | 13 | 13 | 0 |
| Pawn unit | 5 | 5 | 0 |
| Deployment | 40 | 40 | 0 |
| LocalValidation Supervisor | 3 | 3 | 0 |
| BackupRestore | 14 | 14 | 0 |
| Platform INT | 426 | 426 | 0 |
| POS INT | 534 | 533 | 1 |
| **Total** | **5231** | **5230** | **1** |

Skipped 0. Unexecuted 0. No identity ran twice. Discovery itself lists 9 theory rows whose display names repeat (7 Platform unit, 2 POS unit); both instances of each executed and passed.

Migration IDs: Platform **102**, POS **148**. Historical-schema and rollback tests pass unchanged in strength.

### Root causes fixed

- `fix(platform)`: plan `MaxAreas = 0` was persisted as the column default 1 and mapped back as 1. EF now uses sentinel `-1` and the mapper keeps 0.
- `fix(pos)`: connected purchase-order pricing did not pass the supplier selling price to `ConnectedB2bPricingResolver`.
- Test alignment with current authoritative contracts: branch-scoped inventory headers and expiration tracking; ingredient opening stock through `opening-stock`; approved `CustomerCreditPolicy` with an approving actor before utang; storefront `platformBusinessCustomerId`; ManualGCash reference required at confirmation, not placement; `ORD-` order numbers; inventory list expiry projection; Pro/Pro+ paid subscription checkout (no trials); Production secrets supplied with `UseSetting` before the startup guard; required utang notes; linked-customer `allowDeliveryBeyondNormalDistance`; Growth/Starter entitlements.
- Employment tests now verify the current single-employer-per-product policy: a second organization is rejected with `ProductAffiliationConflict`, then accepted after the first staff identity is terminated.
- Contact soft-delete: `PersonalContactSoftDeleteUseCaseTests` (2 tests) verifies delete, email reuse, restore conflict, valid restore, and owner isolation through application use cases. The existing active-email index is preserved.
- Test isolation: `MvpPlanAndSubscriptionDisplayIntegrationTests` now uses a product-wide trial definition instead of a plan-bound trial left by another class in the shared database.

### Commits

`b958173e1` fix(platform) MaxAreas; `2b334b648` fix(pos) connected PO pricing; `d2bd3d046` test(platform); `b4117bad4` test(pos) architecture and unit; `cf9373e62` test(pos) integration.

### Remaining failure

`BranchInventory02CH1ProofIntegrationTests.MICA_FULL_API_E2E_transfers_sales_reservations_consume_and_audits_clean` returns 400 `pos.payment_method.not_entitled`. Online GCash checkout at a branch is blocked while online methods are Coming Soon (`PaymentCapabilityPolicy.IsCheckoutMethodAllowedByEntitlement`), so the branch electronic-reservation proof cannot run. The test was not weakened. Owner decision required.

### Policy questions for the owner

1. Online GCash / Card at branch checkout: keep blocked (retire or re-scope the 02C-H1 electronic-reservation proof) or entitle for tests. Branchless checkout skips this gate, which P29 payment suites currently rely on.
2. Enabling inventory tracking on an already-tracked product silently ignores `OpeningQuantity`.
3. A sale without a branch deducts organization stock but not the primary-branch balance.
4. A suspended (not terminated) staff identity still blocks a new-employer invite; only termination releases it.
5. Purchase-order cancel responses return sub-microsecond timestamps that differ from the stored PostgreSQL value.
6. Pro/Pro+ `DefaultTrialDays` are first written as 14 and then corrected to 0 during plan seeding.
7. The Testing customer-order branch directory publishes no operating hours, so scheduled pickup fails closed outside tests that supply hours.
8. Soft-delete uniqueness: soft delete archives the contact, so `ux_personal_contacts_owner_active_email` (`status = 'Active'`) frees the email for reuse and restore fails with `PersonalContactEmailConflict` while another active contact holds it. Confirm as final.
9. Multiple employers per product remain unapproved.

### Historical exposure

A runtime profile upload remains in history at commit `183201772`. It was untracked in `d9df2ee7c`. History was not rewritten.

## Payment closure (2026-12-21)

Owner decisions:

| Question | Decision | Runtime |
|---|---|---|
| 1. Online GCash / Card | Remain Coming Soon; enforce the same restriction with or without a branch | Changed (below) |
| Manual GCash | Remains supported | Unchanged |
| 2, 3, 4, 5, 6, 7 | Deferred and recorded (R-149, R-150 and the listed items) | Unchanged |
| 8. Contact archive / restore | Preserve current behavior | Unchanged |
| 9. Multiple employers | Preserve single employer per product | Unchanged |

Implementation:

- `CheckoutSale` rejects Card and online GCash with `pos.payment_method.not_entitled` before the branch gate unless an `IOnlineCheckoutAvailability` implementation reports the method available. The POS host registers none, so branchless checkout no longer bypasses the restriction.
- `PaymentCapabilityPolicy.IsOnlineCheckoutMethod` identifies Online / Coming Soon catalog methods; Manual GCash is not one.
- P29 WP12/WP13, payment-attempt and `BranchInventory02CH1` electronic-reservation proofs opt in through the test-only `OnlineCheckoutAvailableFixture`. Reservation, release, consumption, concurrency and inventory-audit assertions are unchanged. No production bypass, skipped test or enabled unfinished payment method.
- Architecture guard `PosOnlineCheckoutComingSoonArchitectureTests` fails if production code registers an online checkout provider.
- Commits: `a7d469bb4` fix(pos), `e99fc7184` test(pos). R-148 closed; `MICA_FULL_API_E2E` passes.

Regression evidence is recorded with B3 in the [B3 report](STAGE-B3-session-and-authentication-isolation.md).

## Ready for B3

Historical answer at final closure: No (A2-D10 and the payment question were open). Superseded on 2026-12-21: the owner approved A2-D10, the payment closure resolved R-148, and B3 was implemented.
