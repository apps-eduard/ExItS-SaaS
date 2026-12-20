# Stage B2 — Remediation plan

[Project state](../../PROJECT_STATE.md) | [B2 report](../reports/STAGE-B2-database-schema-and-api-reconciliation.md) | [Schema comparison](stage-b2-schema-comparison.md)

**Status:** Corrective plan only. B2 did not change application source, tests, schemas, or dependencies.
**Do not weaken tests.** Owner approval is required before any later code or schema work.

Confirmed findings are runtime- or source-verified in B2. Hypotheses are labeled.

## 1. Priority order

| Order | Work | Why first | Parallel? |
|---|---|---|---|
| R1 | Owner decision: how to reconcile `main` vs 2030/LV Personal migrations | Shared LV volumes; `main` model drift | No — gate for any persistence work |
| R2 | Isolate POS migration rollback tests from the shared `PosPostgreSql` collection, or restore schema after rollback | Confirmed cascade: sale-return rollback fails on `pk_supplier_branch_access`, then later CreateProduct HTTP 500s | After R1 decision; isolated test infra only |
| R3 | Align historical-schema tests with current EF inserts (`return_policy_returns_allowed`) | H2/H3 tests migrate before `20260921101931_AddConnectedPoReturnPolicy` then insert current product model | Parallel with R4–R6 after R2 |
| R4 | Update BackupRestore POS seed to include required `scope` | Reproduced `23502` on disposable postgres:16 | Parallel |
| R5 | Reconcile outdated assertions with current contracts | MVP plan count 4; webhook source guards; linked-customer DTO key; Utang notes payloads; GCash/cash-count/source guards | Parallel; do not change employment rules |
| R6 | Re-run customer-order payment-check failures after R2/R3 | A1 23514 `ck_customer_orders_payment_confirmation` | After R2 |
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
| P1 | Same contact email cannot create staff in two orgs | Authorization-policy conflict with outdated multi-employer tests. Keep current single-employer runtime |
| P2 | Suspend orgA/orgB staff test NREs after second invite is blocked | Follow-on of P1 |
| P3 | POS Production security test requires Local Validation connection on port 15534 | Environment configuration of the test host |
| P4 | Customer-order scheduled pickup Testing snapshot omitted OperatingHours | Hypothesis from earlier isolated probe; confirm after R2 |
| P5 | A1 `ck_customer_orders_payment_confirmation` 23514 during rollback/reapply | Confirmed in A1; re-check after shared-schema cascade is fixed |

### Unresolved

- Runtime proof that `main` Platform `MigrateAsync` against extra LV history IDs is safe.
- Remaining POS INT 400/403/409/404 signatures after the shared-collection cascade; some may be independent outdated setup.
- Subscription display/retire tests fail `StartTrial` `IsSuccess` without a captured error code.
- CreateProduct 500 inner exception body was not captured from the API log in B2; the cascade timing is confirmed.
- Full B2 POS INT reproduced A1 totals: **321 failed / 212 passed / 533**. Platform INT reproduced **14 / 406 / 420**.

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
