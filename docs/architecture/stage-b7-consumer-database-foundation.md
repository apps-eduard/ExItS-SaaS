# Stage B7.1 — Consumer database foundation

[Project state](../../PROJECT_STATE.md) | [Decision register](stage-a2-decision-register.md) | [Database standard](DATABASE_ARCHITECTURE_STANDARD.md) | [B7.1 report](../reports/STAGE-B71-consumer-foundation.md) | [B7.1.1 report](../reports/STAGE-B711-consumer-foundation-remediation.md)

**Status:** B7.1.1 foundation independent acceptance **PASS** and merged to `main` at `580e33db7`. B7.5 combined Consumer architecture is on `integration/b75-consumer-combined`. Runtime cutover, Local Validation mutation, and production deployment are **not** authorized.
**B6:** formally closed on `main` after `B64_INDEPENDENT_ACCEPTANCE.md` **PASS**.
**Owner authorization:** B7.1 foundation, then B7.1.1 remediation. Dedicated Consumer database separation remains mandatory before production.

## Architecture direction

| Owner | Database | Schema | DbContext | Runtime today |
|---|---|---|---|---|
| Platform | `ExItS_Platform` / `exits_platform` | `platform`, `catalog` | `PlatformDbContext` | Identity, organizations, subscriptions, entitlements, **and** the 21 `personal_*` tables |
| Consumer | `ExItS_Consumer` / `exits_consumer` | `consumer` | `ConsumerDbContext` | Foundation only. Platform API is **not** wired to this context |
| Pinoy Business POS | `ExItS_PinoyBusinessPOS` / `exits_pos` | `pos` | `PosDbContext` | Unchanged independent POS database |

Rules:

- Independent DbContexts, migrations, credentials, and data ownership.
- Stable identity UUIDs remain the Consumer owner keys.
- Intra-Consumer foreign keys stay inside `ExItS_Consumer`.
- No cross-database foreign keys, FDW, distributed transactions, or direct cross-product database access.
- Cross-product financial workflows must later use idempotent service contracts with durable recovery and reconciliation. B7.1 does not implement those sagas.

## Decision reconciliation

| ID | B7.1 ruling | Rationale |
|---|---|---|
| A2-D05 | Dedicated Consumer database approved for foundation | Owner made separation mandatory before production and authorized B7.1. Cutover is a later authorization. |
| A2-D06 | Platform keeps identity; Consumer baseline includes `personal_user_profiles` and `personal_addresses` | `account_profiles` stay Platform identity display records. Personal operational profiles move with the 21-table baseline, not with login. |
| A2-D09 | Clean initialization for B7.1 rehearsal | Current Local Validation rows are test data. Extraction is not authorized. LV volumes were not modified. |
| A2-D11 | Personal HTTP stays on Platform during B7.1 | Dedicated Consumer API is required before production and is not in this package. |
| B0-D10 | Database foundation now; cookie isolation already B3; API and deployment later | B0 did not approve the split. Cookie isolation is implemented. Remaining B0-D10 items stay sequenced. |
| B2-D02 | Consumer baseline remediates unique active email; Platform index unchanged | Platform runtime and schema stay until cutover authorization. |

Flagged incompatibilities, none of which block B7.1 foundation:

- B2-D02 remains awaiting for the live Platform index `ux_personal_contacts_owner_active_email`.
- Utang-migration destination ownership is unresolved. No cutover in B7.1.
- A2-D11 Consumer API is deferred.
- Shared Local Validation volumes remain forbidden as a split lab.
- Architecture draft counted 28 identity FKs. Live and source count is **27** identity + **2** organization = **29** cross-owner keys.

## Persistence foundation

Project: `src/Consumer/ExItS.Consumer.Infrastructure`.

- Schema `consumer`.
- Initial migration `20261224023402_InitialConsumerBaseline` creates all 21 `personal_*` tables.
- Follow-up migration `20261224082046_AddConsumerSupportingIndexes` restores the nine Platform supporting indexes that previously backed removed cross-owner foreign keys.
- SQL-managed index `ux_personal_connection_requests_pending_user_pair` is created in `Up` and dropped in `Down`.
- Consumer unique email index: `email IS NOT NULL AND status = 'Active' AND is_deleted = FALSE`.
- Consumer reward claims gain an intra-database FK to `personal_reward_transactions` (`Restrict`). Platform still has no such FK.
- Clean initialization seeds `personal-digital-records-extended` and `personal-ad-free`. Seed is application-level. Rollback/re-apply restores tables and indexes; operators must re-seed.
- `AddConsumerPersistence` is **not** registered in Platform API.

### Supporting indexes restored in B7.1.1

| Table | Column | Live index name |
|---|---|---|
| `personal_connection_requests` | `target_user_identity_id` | `IX_personal_connection_requests_target_user_identity_id` |
| `personal_contacts` | `linked_user_identity_id` | `IX_personal_contacts_linked_user_identity_id` |
| `personal_contacts` | `resolved_user_identity_id` | `IX_personal_contacts_resolved_user_identity_id` |
| `personal_organization_connection_blocks` | `organization_id` | `IX_personal_organization_connection_blocks_organization_id` |
| `personal_reminders` | `created_by_user_identity_id` | `IX_personal_reminders_created_by_user_identity_id` |
| `personal_shared_utang_preferences` | `counterparty_user_identity_id` | `ix_personal_shared_utang_prefs_counterparty` |
| `personal_utang_entries` | `created_by_user_identity_id` | `IX_personal_utang_entries_created_by_user_identity_id` |
| `personal_utang_entries` | `resolved_by_user_identity_id` | `IX_personal_utang_entries_resolved_by_user_identity_id` |
| `personal_utang_invitations` | `accepted_by_user_identity_id` | `IX_personal_utang_invitations_accepted_by_user_identity_id` |

The shared-Utang counterparty index uses a shortened live name because `IX_personal_shared_utang_preferences_counterparty_user_identity_id` is 68 characters and PostgreSQL truncates identifiers at 63. Catalog, EF snapshot, migration, restore validator, and live `pg_indexes` use the shortened name.

## Cross-owner foreign-key replacements

The 29 Platform-era keys become opaque UUID columns. Catalog: `ConsumerCrossOwnerReferencePolicy`.

Identity validation (`ConsumerIdentityLifecycle`):

- Writes require a Personal account class, null `HomeOrganizationId`, and an enabled identity.
- Organization staff, Platform identities, disabled Personal identities, empty ids, missing snapshots, and `HomeOrganizationId`-bound Personal identities cannot own Consumer rows.
- Organization references require a matching Platform organization snapshot.
- Consumer never opens the Platform database. Validation is an application/API contract for a later host.

Deletion lifecycle remains a coded contract only. `ConsumerRuntimeImplementationGates` records the mandatory runtime gates:

1. Platform disables or deletes the Personal identity.
2. Platform emits a lifecycle event; it does not open `ExItS_Consumer`.
3. Consumer applies the owner-approved retention policy.
4. Former `Cascade` columns are cleaned by Consumer jobs, not by a database FK.
5. Former `Restrict` columns keep historical ledger rows until an explicit erasure workflow.
6. Former `SetNull` columns clear optional identity ids.
7. POS continues to tolerate a missing Personal public id.

Those gates are unimplemented in the unwired foundation and are mandatory before Consumer API hosting or cutover.

## Operations

- Provisioning: `ConsumerDatabaseProvisioning`, `tools/ExItS.ConsumerDatabase.Cli`, and `ops/consumer/Initialize-ConsumerDatabase.ps1`.
- Target guard refuses ports `15533`, `15534`, `5434` and Platform/POS database names. Design-time `dotnet ef` requires `CONSUMER_DATABASE` or an explicit connection string and calls the same guard. There is no default host or port.
- Least privilege:
  - `exits_consumer_owner` applies migrations.
  - `exits_consumer_app` receives DML on Consumer tables. Migration-history DML is revoked.
  - `exits_consumer_backup` receives `CONNECT` and `SELECT` only.
- Migrations must run as the owner role, not the application, backup, or unrestricted admin role.
- Shared-instance single-replica pool budget: Platform **24** + POS **32** + Consumer **12** = **68** of **97** usable (`max_connections=100`, 3 reserved). Headroom **29**. Maintenance reserve at least **10**. `PortfolioConnectionPoolBudget` accounts for replicas, workers, maintenance, and separate database hosts. Multi-replica: R-221.
- Backup kind `Consumer` / `EXITS_CONSUMER_DATABASE`. Restore automatically runs `ValidateConsumerAsync`, including the nine supporting indexes. Current Platform/POS pre-deploy backup is unchanged until cutover.

## Schema defects and required remediation

| Defect | Current Platform | Consumer baseline | Later required work |
|---|---|---|---|
| Unique active contact email ignores `is_deleted` (B2-D02) | Unchanged | Remediated | Apply the same predicate on Platform only with cutover authorization |
| `personal_reward_claims.reward_transaction_id` has no FK | Unchanged | Restrict FK added | Confirm zero orphans before any extraction |
| Feature definitions empty until admin ensure/redeem | Runtime lazy-create | Clean seed of the two known codes | Keep Admin economics ownership |
| Pending-pair unique index is SQL-managed | Platform migration | Same SQL on schema `consumer` | Keep in SQL-managed registry |
| Personal purge relies on `platform_users` CASCADE | LV helper | Not applicable | Redesign per-database purge before cutover |
| Contact email uniqueness is case-sensitive | Unchanged | Unchanged | Recorded standard gap; do not silently change contact identity semantics |
| `personal_feature_entitlements.feature_code` has no FK to definitions | Unchanged | Unchanged | Matching Platform compatibility; do not add silently |
| Unpaged Consumer lists (R-227) | Unchanged | Unchanged | Pagination before production scale |

Financial money columns remain `decimal(18,4)`. B7.1.1 does not change financial or contact identity semantics.

## Compatibility and deferred runtime

Intentional compatibility:

- Case-sensitive contact email uniqueness matches Platform.
- Pending-pair unique index remains SQL-managed and absent from the EF snapshot, matching Platform. Live index is present.
- Feature-code entitlements keep no FK, matching Platform.
- Feature-definition seed is application-level.

Deferred runtime responsibilities:

- Consumer API host and live identity introspection.
- Identity write enforcement and deletion/retention jobs.
- Cross-database financial sagas.
- Production PgBouncer or separate database hosts for multi-replica scale-out.
- Explicit connection-string `MaxPoolSize` still bypasses coded defaults; operators must keep the shared-host budget.

## PWA and future Capacitor adapter boundary

B6 storage isolation stays in force. Each app owns only its named service worker, caches, IndexedDB, and keys. Browser storage is not permanent.

B7.1 does **not** implement Capacitor, native SQLite, or offline checkout.

Future adapter boundary, documentation only:

- Persistence port: Consumer local store operations used by Pinoy One.
- Web/PWA adapter: current IndexedDB / `pinoy-one.` registry.
- Future native adapter: Capacitor SQLite with the same ownership and account-isolation rules.
- No shared IndexedDB or SQLite files with Pinoy Business POS.
- Server remains authoritative. Offline checkout is out of scope.

## Explicit exclusions

No Platform runtime switch, no Personal table drop, no LV migration, no protected 2030 change, no `main` merge, no production cutover, no Capacitor, no new third-party packages.
