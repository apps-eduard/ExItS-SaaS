# ExItS Database Architecture Standard

Status: proposed canonical standard (Stage B2.1). Baseline: `main` `7352d950f`.
Enforcement: `.cursor/rules/exits-database-{architecture,migrations,integrity,performance}.mdc` and the `DatabaseGovernance` integration tests in `tests/ExItS.Platform.IntegrationTests` and `tests/ExItS.PinoyBusinessPOS.IntegrationTests`.

"Must" rules are enforced by a guard test or by review. "Should" rules are design defaults that need evidence to override.

## 1. Data ownership

| Owner | Database | Schemas | Holds |
| --- | --- | --- | --- |
| Platform | Platform database | `platform`, `catalog` | Identity, organizations, memberships, plans, subscriptions, entitlements, global catalog, audit |
| Consumer (Personal Finance) | Platform database today; B7.1 Consumer foundation exists unwired; dedicated Consumer database required before production | `platform` (`personal_*` tables) today; proposed `consumer` schema on `ExItS_Consumer` | Personal contacts, Utang relationships and entries, reminders, todos, notifications |
| PinoyBusinessPOS | POS database | `pos` | Sales, inventory, purchasing, business credit, seller orders, POS staff roles |
| Other products (for example BNPL) | Their own database | Their own schema | Their own operational data |

- A database must contain only the schemas of its owner, plus EF Core's `__EFMigrationsHistory`.
- POS data must not contain PHI, Personal tables, or Platform identity tables.
- Consumer data is Consumer-owned even while it is hosted in the Platform database. New Personal tables use the `personal_` prefix. They may reference organizations only through a reviewed link (`personal_organization_connection_blocks`, `personal_utang_migration_batches`). Adding a link requires an explicit reviewed-registry change in the guard test.

## 2. Cross-product references

- Foreign keys must stay inside one database and one owner. There are no cross-database foreign keys, joins, views, or `dblink`/FDW access.
- A reference to another owner's record is an opaque identifier (`Guid` / `uuid`) with no FK. The owning product resolves it through its API or an event, never through the other database.
- Copy display values you need at write time (a snapshot) rather than reading them across databases later.
- Deletion in one product must not assume a cascade into another. A consumer of an opaque identifier must tolerate the referenced record being missing.

## 3. Tenant and owner isolation

- Every business row carries its tenant key (`organization_id`). Every Personal row carries its owner key (`owner_user_identity_id`, `ledger_owner_user_identity_id`, or the participant user columns).
- The owner or tenant filter must be applied in SQL inside the repository query, never by filtering in memory after a broader load.
- Unique and lookup indexes on tenant or owner data should lead with the tenant or owner column.
- Organization staff identities (`HomeOrganizationId` set) must never read Personal data. Personal identities never gain staff membership. See `exits-identity-model.mdc`.

## 4. Migrations and rollback

- One EF Core migration stream per `DbContext`. Migration IDs are unique and ordered. `HasPendingModelChanges()` must be false on `main`.
- Every migration must have a working `Down`. Guards roll back the latest migrations and re-apply them on disposable PostgreSQL, and require an identical schema fingerprint.
- Schema objects that EF Core cannot model (expression or `LEAST`/`GREATEST` indexes, partial indexes with complex predicates, triggers) are allowed as **SQL-managed objects** only if all of these hold:
  1. Created in `Up` and dropped in `Down` of a migration using `migrationBuilder.Sql`.
  2. Listed by exact name in the guard's SQL-managed registry.
  3. Covered by a behavioral test that proves the constraint (for example a `23505` unique violation).
- Absence of a SQL-managed object from the EF snapshot is expected and is not a defect.
- Migrations are applied by the deployment process, never by `Migrate()` on an API startup path in production.
- A data migration that can fail on existing data (a new unique index, a NOT NULL column, a CHECK constraint) must ship with a pre-check query and a documented remediation.

## 5. Reviewed exceptions

Exceptions are explicit, named, and reviewed. Guards fail on any **new** drift and on any **stale** registry entry. Registries must never be widened automatically or by pattern.

| Registry | Entry | Reason |
| --- | --- | --- |
| Platform SQL-managed indexes | `ux_personal_connection_requests_pending_user_pair` | Unordered user pair (`LEAST`/`GREATEST`) while `Pending` |
| Consumer SQL-managed indexes | `ux_personal_connection_requests_pending_user_pair` | Same unordered pending-pair index on schema `consumer` |
| Platform Personal → organization links | `personal_organization_connection_blocks`, `personal_utang_migration_batches` | Reviewed Consumer ↔ business links |
| POS SQL-managed or legacy indexes | `IX_connected_po_receiving_issue_lines_receiving_issue_id`, `IX_purchase_order_lines_product_id`, `ix_repayments_org_customer_check_clearing`, `ux_return_batch_refunds_org_client_refund_id` | Created by SQL migrations; not declared in the model |
| POS model indexes missing from the database | `inventory_transfers(stock_request_id)`, `product_units(product_id)` | Legacy drift; reconcile in a future authorized migration |

Changing a registry requires a reviewer to confirm the object is intentional and a migration or behavior test to back it.

## 6. Money, currency, concurrency, and idempotency

- Money and quantity columns must use bounded `numeric(p,s)`. Unbounded `numeric`, `real`, and `double precision` are not allowed for money or quantity.
  - Personal ledger: `numeric(18,4)` with a `char(3)` currency code.
  - POS money scale is at least 2; POS quantity scale is at least 3.
- An amount is always stored together with its currency, or under a documented single-currency rule. Totals must not add amounts across currencies. Personal dashboard totals are single-currency (`PHP`) today.
- Mutable aggregates that can be edited concurrently use optimistic concurrency (`aggregate_version` or `xmin` concurrency token). Stock, balance, and refund limits must be enforced in the same transaction as the write, not only in an earlier read.
- Every client-retryable write carries an idempotency key. Each `idempotency_key` column must be covered by a unique index whose scope matches the intended retry scope (for example per organization).

## 7. Soft-delete integrity

- A soft-deletable table has `is_deleted`, `deleted_at_utc`, and `deleted_by_*`, or a status that is coupled to deletion (for example contacts move to `Archived`).
- Unique indexes on soft-deletable tables must be scoped to live rows through `is_deleted` or the coupled status. Otherwise a deleted row blocks re-creation.
- Restore must re-validate every uniqueness rule before reactivating a row and must fail with a specific error code on conflict.
- Soft delete must be refused while dependent financial records are open (non-zero balances, pending or disputed entries, scheduled reminders).
- Normalized comparisons (case, whitespace) used by the application must match the database constraint. Where they differ (contact email uniqueness is case-sensitive in the database today), the gap is recorded as a risk until a migration closes it.

## 8. Indexes, pagination, and query performance

- No per-row queries in dashboards, lists, or reports. Use grouped or set-based queries whose command count does not grow with row count.
- Sort keys must be total: include a unique tie-breaker (`id`).
- New lists that can grow without a bound should support keyset (cursor) pagination. Existing offset endpoints stay backward compatible; add an optional cursor rather than changing the response shape.
- Search uses a normalized column or expression that matches the comparison used in SQL.
- An index is added only with plan evidence (`EXPLAIN (ANALYZE, BUFFERS)` on representative synthetic data) showing that it is used and helps. Unused speculative indexes are not allowed.
- Performance measurements are test-only, gated by an environment variable, and never assert timing thresholds in ordinary CI.

## 9. Backup and recovery

- Platform, Consumer, and each product database are backed up and restored **independently** (`pg_dump -Fc`). No restore procedure may require another product's database. Consumer backup kind is configured in B7.1; runtime cutover is not authorized.
- Tooling: `ops/backup/`, `src/Shared/ExItS.BackupRestore`, `tools/ExItS.BackupRestore.Cli`. Runbook: `docs/runbooks/postgresql-backup-and-restore.md`.
- A migration that rewrites or drops data should have a pre-deploy backup (`ops/deploy/Invoke-ExItsPreDeployBackup.ps1`) and a verified restore path.
- Backups, dumps, and credentials are never committed.
- Production backup and restore are not yet proven. Do not claim otherwise until the production exit criteria are met.

## 10. Future independent databases

The target state is one database per owner: Platform identity, Consumer, and each product. A dedicated Consumer database is a **mandatory pre-production requirement**. B7.1.1 foundation is on `main`. B7.3 dedicated Consumer API is on a feature branch; runtime cutover is not authorized. Proposed name: `ExItS_Consumer` (live lowercase convention `exits_consumer`). Canonical foundation: [stage-b7-consumer-database-foundation.md](stage-b7-consumer-database-foundation.md).

Design now so the split stays mechanical:

- Keep `personal_*` tables free of FKs into organization or business tables except through the reviewed links.
- Reference Platform users from Personal tables by identity ID only.
- Keep Consumer repositories and migrations separable from Platform identity code.
- Each new product starts with its own `DbContext`, schema, database, migration stream, backup set, and governance guard.

## 11. Test safety

- Relational behavior is proven only on PostgreSQL through Testcontainers. EF InMemory is not evidence of PostgreSQL behavior.
- Governance tests refuse non-local hosts and the local-validation ports (15533, 15534).
- Tests never connect to an existing or production database.
