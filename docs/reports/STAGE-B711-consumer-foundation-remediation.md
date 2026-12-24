# Stage B7.1.1 — Consumer database foundation remediation

| Field | Value |
|---|---|
| Status | Remediation ready for independent acceptance. **STOP.** Not merged to `main`. |
| Branch | `feat/b7-consumer-foundation` |
| Baseline audited HEAD | `313b0778efb82997f8f32853e98ac239a83acdd8` |
| Remediation commit | `63a6df7aa3468916c0c5a39f1c75a3c188986ee3` |
| Docs commit | `9535b4adb374efb977194c5908c52654dfbfbfa8` |
| Independent acceptance of B7.1 | **FAIL** (`B71_INDEPENDENT_ACCEPTANCE.md`) |
| Baseline `main` | `67ca32505f185111945e63453a2b60f6ab637f8e` |
| Runtime | Platform still owns the 21 `personal_*` tables. Consumer persistence remains unwired. |
| Date | 2026-12-24 |

## Delivered

- Restored the nine Platform supporting indexes on the Consumer baseline, with EF mapping, snapshot, migration, restore validator, and live PostgreSQL 18 names in agreement.
- Shared-instance single-replica pool defaults: Platform 24 + POS 32 + Consumer 12 = 68 of 97 usable connections; headroom 29; maintenance reserve at least 10.
- Configurable `PortfolioConnectionPoolBudget` accounting for replicas, workers, maintenance, and separate database hosts.
- Design-time factory requires an explicit guarded connection string. No default host or port.
- Least-privilege owner, application, and backup roles. Migrations run as owner. Application DML on `__EFMigrationsHistory` is revoked.
- Consumer restore automatically runs `ValidateConsumerAsync`.
- Identity contract tests cover disabled users, staff, Platform identities, organization-bound identities, and valid Consumer accounts.
- Unwired identity lifecycle and deletion enforcement recorded as mandatory runtime gates.

## Finding resolution

| ID | Resolution |
|---|---|
| B71-H-01 | Nine supporting indexes restored in `20261224082046_AddConsumerSupportingIndexes`. Shared-Utang counterparty live name is `ix_personal_shared_utang_prefs_counterparty` because the EF-style 68-character name exceeds PostgreSQL's 63-character identifier limit. Architecture, Consumer integration, and restore validation assert the nine names. |
| B71-H-02 | Defaults reduced to 24/32/12. POS checkout concurrency class **17/17** passed with `MaxPoolSize=32`, including c=50 and 16-worker sustained conservation. Full POS integration **570/570** passed. The historical M-3.1.1 live 53-cell harness was not re-executed; automated conservation, idempotency, and sustained checkout evidence showed no regression. |
| B71-M-01 | Design-time factory no longer defaults to port 5434 and calls `ConsumerDatabaseTargetGuard`. |
| B71-M-02 | Initialize script calls `ExItS.ConsumerDatabase.Cli`. Migrations use the owner connection string. |
| B71-M-03 | App role DML grant revokes `__EFMigrationsHistory`. Live probe: history delete returns `42501`. |
| B71-M-04 | `exits_consumer_backup` provisioned with `CONNECT` + `SELECT`. Insert denied `42501`. |
| B71-M-05 | `RestoreAsync` auto-validates Consumer restores and fails the restore if validation fails. |
| B71-M-06 | Identity tests expanded. Runtime enforcement remains unwired and is listed in `ConsumerRuntimeImplementationGates`. |
| B71-M-07 | Non-incremental Release rebuild of `ExItS.slnx`: **0 errors, 110 warnings**. Independent B7.1 audit also recorded 110. The earlier B7.1 ready report's 96-warning figure is historical and not reused. |
| B71-L-01 | Documented: seed is application-level; re-seed after rollback/re-apply. |
| B71-L-02 | Case-sensitive contact email uniqueness retained, matching Platform. |
| B71-L-03 | Pending-pair unique index remains SQL-managed, matching Platform. |
| B71-L-04 | Feature-code entitlements remain without FK, matching Platform. |
| B71-L-05 | Design-time password default removed with the 5434 default. |
| B71-L-06 | Inherited SSH.NET NU1903 remains. No new third-party packages. |
| B71-L-07 | Guard still refuses reserved ports and Platform/POS names, not every non-disposable host. Acceptable while unwired. |

Financial `decimal(18,4)` columns and contact identity semantics were not changed.

## Exclusions

No cutover, no Platform Personal schema change, no LV mutation, no 2030 change, no Capacitor, no Consumer API, no `main` merge.

## Verification

- Restore + non-incremental Release build of `ExItS.slnx`: 0 errors, 110 warnings.
- Full suite: **5332 passed / 0 failed / 0 skipped** across 13 test projects, including Consumer integration 8/8, ArchitectureTests 237/237, Deployment 41/41, BackupRestore 14/14, Platform integration 460/460, POS integration 570/570.
- Disposable PostgreSQL 18: 21 tables, 0 cross-owner FKs, 11 intra-Consumer FKs, nine supporting indexes, pending-pair index, clean seed, rollback/re-apply fingerprint match, owner/app/backup privilege denials, Consumer backup/restore with automatic validation.
- Platform still maps 21 `personal_*` tables. Pinoy One remains `pinoy-one.`; POS remains `exits-pos`. Platform/POS source versus `main` changed only the authorized pool defaults.
- Local Validation and 2030 were not modified.

## Next

Independent acceptance of B7.1.1 by Agent 2. Later packages (not authorized here): Consumer API, extraction or cutover, Platform `personal_*` removal, production hosts.
