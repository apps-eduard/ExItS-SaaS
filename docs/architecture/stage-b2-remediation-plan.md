# Stage B2 — Remediation plan

[Project state](../../PROJECT_STATE.md) | [B2 report](../reports/STAGE-B2-database-schema-and-api-reconciliation.md) | [Schema comparison](stage-b2-schema-comparison.md)

**Status:** R1–R6 and the final corrective closure are complete (2026-12-21). Full regression: 5230 passed / 1 failed / 0 skipped / 0 unexecuted of 5231. Sections 2 and the Unresolved list keep the original investigation findings with their resolution.
**Do not weaken tests.** Owner approval is required before any later code or schema work.

Confirmed findings are runtime- or source-verified in B2. Hypotheses are labeled.

## 1. Priority order

| Order | Work | Why first | Parallel? |
|---|---|---|---|
| R1 | Port 2030 Personal migrations (`20261130120000`, `20261130140000`) into `main` | **Completed (2026-12-21)** — Platform 102 unique IDs; disposable PostgreSQL 4/4 passed |
| R2 | Isolate POS migration rollback tests and fix `pk_supplier_branch_access` Down | **Completed (2026-12-21)** — `SyncMb2PartyAccessAndSetupProgress.Down` collapses multi-`grant_source`; rollback tests isolated |
| R3 | Align H2/H3 historical-schema tests with schema-compatible SQL seeds | **Completed (2026-12-21)** — `HistoricalPosProductSeed` covers product/sale/order; H2/H3 pass |
| R4 | Update BackupRestore and P29 POS seeds for `products.scope` and discount reconciliation | **Completed (2026-12-21)** — `ExItS.BackupRestore.Tests` 14/14 passed |
| R5 | Reconcile verified outdated assertions with current runtime contracts | **Completed (2026-12-21)** — verified assertions updated; single-employer and product conflicts preserved/documented |
| R6 | Complete isolated solution regression after R1–R5 | **Completed (2026-12-21)** — final batched run with unique-identity coverage: 5230 passed / 1 failed / 0 skipped / 0 unexecuted of 5231. Remaining failure needs an owner payment-policy decision (see P6) |
| R7 | NU1903 SSH.NET via Testcontainers 4.6.0 | Advisory only; no upgrade in B2 | Separate authorized dependency WP |
| R8 | EHG isolation failures | Pre-existing; not a schema issue | Separate UI isolation WP |
| R9 | Cookie isolation design | A2-D10 | B3 only after owner decision |
| R10 | Consumer DB extraction | A2-D05/D09/D11 | B7 only if authorized |

## 2. Verified root causes

### Schema / test-infrastructure

| ID | Finding | Class | Evidence | Affected |
|---|---|---|---|---|
| S1 | `main` Platform missing two 2030 Personal migrations | Confirmed schema drift | ID diff `main` 100 vs 2030/LV 102 | Platform migrations, LV volumes |
| S2 | POS source/LV/2030 IDs identical at 148 | Confirmed | ID diff | A2 147 count superseded |
| S3 | H3/H2 tests insert current `Product` model onto pre-`return_policy_returns_allowed` schema | Confirmed | `42703` on disposable Testcontainers | `ExactProjectBranchInventoryReservationsMigrationTests`, `ReconcileBranchInventoryReservationsMigrationTests` |
| S4 | Shared collection rollback of sale returns fails creating `pk_supplier_branch_access` | Confirmed | Full POS INT; `AddPosSaleReturnsMigrationTests` | Shared `PosPostgreSqlFixture` |
| S5 | CreateProduct HTTP 500 cascade after S4 | Confirmed in full POS INT (147 `InternalServerError`); isolated current-schema CreateProduct previously passed | Same collection after S4 | Most A1 POS INT 500s |
| S6 | BackupRestore seed omits `products.scope` | Confirmed | `23502` | `P29Wp14BackupRestoreRecoveryTests` |
| S7 | Soft-delete unique email index ignores `is_deleted` | Confirmed live index | LV + 2030 snapshot | 2030 People uniqueness |
| S8 | Shared-collection `MigrateAsync` re-applies `ck_customer_orders_payment_confirmation` against leftover order rows | Confirmed | 80 POS INT `23514` failures, starting at H2 persist `MigrateAsync` | Shared `PosPostgreSql` collection |
| S9 | Some POS INT SQL seeds omit `products.scope` | Confirmed | 2 POS INT `23502` | P29 WP11 / WP13 tests |

### Outdated assertions (do not change business rules to match old tests)

| ID | Finding | Evidence |
|---|---|---|
| A1 | MVP plan tests expect 3; `MvpPosPlanCodes.All` is 4 | Platform INT / unit catalog test |
| A2 | Catalog/architecture source guards forbid `webhook` after PayMongo mapping | Architecture 11; CatalogApiTests |
| A3 | Architecture cookie test looks for `PlatformAuthCookiePolicy.SessionCookieSecure`; source uses `PlatformSessionCookiePolicy` | Architecture fail |
| A4 | Linked-customer context now includes `AllowDeliveryBeyondNormalDistance` | Platform unit + INT |
| A5 | Utang relationship tests omit required notes; API returns 400 `platform.personal.utang.notes.required` | Isolated probe + Platform INT |
| A6 | Manual GCash tests expect Pending/reference rules that current domain no longer applies the same way | POS unit 19 group |
| A7 | Cash-count default Optional vs current Required | POS unit |
| A8 | POS/architecture slice guards fail on later connected-supplier, inventory, and reporting types | Architecture + POS unit source scans |
| A9 | Growth introspection expects `StoreAdvancedReports`; current Growth catalog has `AdvancedReportsEnabled: false` | POS INT commercial spine |

### Policy / environment

| ID | Finding | Class |
|---|---|---|
| P1 | Same contact email cannot create staff in two orgs | **Resolved in tests** — tests now verify rejection (`ProductAffiliationConflict`) and acceptance after termination. Single-employer runtime unchanged |
| P2 | Suspend orgA/orgB staff test NREs after second invite is blocked | **Resolved in tests** — follow-on of P1 |
| P3 | POS Production security test requires Local Validation connection on port 15534 | **Resolved** — Production test hosts supply secrets through `UseSetting` before the startup guard; no LV connection |
| P4 | Customer-order scheduled pickup Testing snapshot omitted OperatingHours | **Confirmed** — Testing directory publishes no hours; tests supply a scheduled-pickup directory. Product behavior is an owner question |
| P5 | A1 `ck_customer_orders_payment_confirmation` 23514 during rollback/reapply | **Resolved** — eliminated with the R2 rollback isolation |
| P6 | Online GCash/Card blocked at branch checkout while Coming Soon | **Open — owner decision.** Blocks `BranchInventory02CH1ProofIntegrationTests.MICA_FULL_API_E2E_…`; test not weakened |

### Unresolved

- ~~Runtime proof that `main` Platform `MigrateAsync` against extra LV history IDs is safe.~~ Resolved by R1 (102 IDs) and the 2030-compatible idempotent startup check.
- ~~Remaining POS INT 400/403/409/404 signatures.~~ Resolved by aligning tests with current branch, credit-approval, storefront, ingredient, and subscription contracts; one P6 failure remains.
- ~~Subscription display/retire tests fail `StartTrial`.~~ Root cause: the shared database supplied a plan-bound trial definition from another class. The test now selects a product-wide trial.
- ~~CreateProduct 500 cascade.~~ Eliminated with R2.
- Investigation baseline (2026-12-20): POS INT 321 / 212 / 533; Platform INT 14 / 406 / 420. Final (2026-12-21): POS INT 1 / 533 / 534; Platform INT 0 / 426 / 426.

### Product fixes during final closure

- `MaxAreas = 0` was persisted as the column default 1 and read back as 1 (EF sentinel and mapper fixed).
- Connected purchase-order pricing now passes the supplier selling price to `ConnectedB2bPricingResolver`.

### Policy questions recorded, not changed

Online payment at branch checkout (P6); enable-tracking ignores `OpeningQuantity` on already-tracked products; branchless sales do not deduct the primary-branch balance; suspended staff still block a new-employer invite; purchase-order cancel timestamp precision; Pro/Pro+ `DefaultTrialDays` written as 14 then corrected to 0; Testing customer-order directory has no operating hours; soft-delete uniqueness confirmation; multiple employers.

## 3. Acceptance tests for later authorized work

- Unique Platform migration IDs on `main` equal accepted LV history, or LV is rebuilt only with owner approval.
- POS INT on a fresh Testcontainers database: H3 tests, sale-return rollback, CreateProduct, customer-order payment confirmation.
- BackupRestore 14/14 on disposable containers.
- Platform INT Utang migration tests include required notes or the owner changes the notes rule.
- Employment tests match current single-employer runtime unless the owner approves multiple employers.
- Architecture/EHG remain recorded until they pass; do not claim resolution early.
- No test connection string points at 15533 / 15534.

## 4. Rollback

B2 documentation commits can be reverted on `main` only. Do not reset 2030. Later schema work must keep pre-change dumps of each database. Do not delete volumes without approval.

## 5. Owner decisions required

1. Port 2030 Personal migrations onto `main`, author equivalent `main` migrations, or rebuild LV from an accepted source.
2. Soft-delete uniqueness: keep current index or exclude deleted contacts.
3. A2-D05 dedicated Consumer database.
4. A2-D09 clean initialization versus test-data extraction.
5. A2-D10 cookie/host isolation before B3.
6. A2-D11 Consumer API host.
7. Whether later work packages may update outdated assertions without changing runtime contracts.
8. Multiple employers — still pending; do not change current guards.

## 6. Complexity

| Item | Impact | Complexity |
|---|---|---|
| Personal migration reconciliation | Unblocks shared LV and 2030/main alignment | Medium; owner-gated |
| POS test collection isolation | Unblocks most POS INT noise | Medium |
| Assertion updates | Clears unit/architecture noise | Low–medium; must preserve contracts |
| BackupRestore seed | Restores current-schema drill | Low |
| Consumer DB split | Large | High; not B2/B3 |
| SSH.NET upgrade | Test-only advisory | Low after authorized WP |

No performance capacity is claimed.
