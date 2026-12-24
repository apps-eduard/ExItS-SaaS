# Stage B7.1 — Consumer database foundation

[Project state](../../PROJECT_STATE.md) | [Decision register](stage-a2-decision-register.md) | [Database standard](DATABASE_ARCHITECTURE_STANDARD.md) | [B7.1 report](../reports/STAGE-B71-consumer-foundation.md)

**Status:** B7.1 foundation implemented on `feat/b7-consumer-foundation`. Runtime cutover, `main` merge, Local Validation mutation, and production deployment are **not** authorized.
**B6:** formally closed on `main` after `B64_INDEPENDENT_ACCEPTANCE.md` **PASS**.
**Owner authorization:** B7.1 foundation only. Dedicated Consumer database separation remains mandatory before production.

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
- SQL-managed index `ux_personal_connection_requests_pending_user_pair` is created in `Up` and dropped in `Down`.
- Consumer unique email index: `email IS NOT NULL AND status = 'Active' AND is_deleted = FALSE`.
- Consumer reward claims gain an intra-database FK to `personal_reward_transactions` (`Restrict`). Platform still has no such FK.
- Clean initialization seeds `personal-digital-records-extended` and `personal-ad-free`.
- `AddConsumerPersistence` is **not** registered in Platform API.

## Cross-owner foreign-key replacements

The 29 Platform-era keys become opaque UUID columns. Catalog: `ConsumerCrossOwnerReferencePolicy`.

Identity validation (`ConsumerIdentityLifecycle`):

- Writes require a Personal account class, null `HomeOrganizationId`, and an enabled identity.
- Organization staff and Platform identities cannot own Consumer rows.
- Organization references require a matching Platform organization snapshot.
- Consumer never opens the Platform database. Validation is an application/API contract for a later host.

Deletion lifecycle:

1. Platform disables or deletes the Personal identity.
2. Platform emits a lifecycle event; it does not open `ExItS_Consumer`.
3. Consumer applies the owner-approved retention policy.
4. Former `Cascade` columns are cleaned by Consumer jobs, not by a database FK.
5. Former `Restrict` columns keep historical ledger rows until an explicit erasure workflow.
6. Former `SetNull` columns clear optional identity ids.
7. POS continues to tolerate a missing Personal public id.

## Operations

- Provisioning: `ConsumerDatabaseProvisioning` and `ops/consumer/Initialize-ConsumerDatabase.ps1`.
- Target guard refuses ports `15533`, `15534`, `5434` and Platform/POS database names.
- Least privilege: owner role for migrations; app role for DML only.
- Pool budget: Platform 32 + POS 48 + Consumer 16 = 96 ≤ 97 usable (`max_connections=100`, 3 reserved). Multi-replica: R-221.
- Backup kind `Consumer` / `EXITS_CONSUMER_DATABASE`. Current Platform/POS pre-deploy backup is unchanged until cutover.

## Schema defects and required remediation

| Defect | Current Platform | Consumer baseline | Later required work |
|---|---|---|---|
| Unique active contact email ignores `is_deleted` (B2-D02) | Unchanged | Remediated | Apply the same predicate on Platform only with cutover authorization |
| `personal_reward_claims.reward_transaction_id` has no FK | Unchanged | Restrict FK added | Confirm zero orphans before any extraction |
| Feature definitions empty until admin ensure/redeem | Runtime lazy-create | Clean seed of the two known codes | Keep Admin economics ownership |
| Pending-pair unique index is SQL-managed | Platform migration | Same SQL on schema `consumer` | Keep in SQL-managed registry |
| Personal purge relies on `platform_users` CASCADE | LV helper | Not applicable | Redesign per-database purge before cutover |
| Contact email uniqueness is case-sensitive | Unchanged | Unchanged | Recorded standard gap |
| Unpaged Consumer lists (R-227) | Unchanged | Unchanged | Pagination before production scale |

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
