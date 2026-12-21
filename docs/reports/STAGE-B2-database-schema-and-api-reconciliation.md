# Stage B2 — Database schema and API reconciliation

| Field | Value |
|---|---|
| Status | Investigation, contract freeze, and remediation plan recorded. Schema reconciliation remains blocked. B3 not started. |
| Date | 2026-12-20 |
| Workstream | Stage B — B2 investigation, planning, and isolated verification only |
| Authorization | Owner accepted B0/B1 and authorized B2 investigation, reconciliation planning, contract baselining, and isolated verification |
| Inspected `main` | `e3a89e43d` |
| Protected 2030 | HEAD `aef2d3b69`, dirty, read-only |
| Next phase | B3 only after owner review, schema-blocker decision, and A2-D10. Do not start B3 or B7 from this report. |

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

## Ready for B3

No. B2 R1–R6 corrective implementation is complete (Platform 102 / POS 148 aligned, BackupRestore 14/14, POS rollback cascade eliminated, verified outdated assertions corrected), and Agent 2's B2.1 database governance handoff (`C:\Users\speed\Desktop\ExItS-B2-Handoff\database-governance.md`) is recorded. B3 remains blocked pending owner decision on **A2-D10** (cookie isolation), soft-delete uniqueness policy, and triage of remaining non-schema test failures (`StartTrial`, commercial timestamp idempotency, `ConnectedCatalogSharingPricingTests`, P1/P2 multi-employer tests, and residual POS INT 400/409/production-config failures).
