# Stage B2 — Schema comparison

[Project state](../../PROJECT_STATE.md) | [B2 report](../reports/STAGE-B2-database-schema-and-api-reconciliation.md) | [API inventory](stage-b2-api-contract-inventory.md) | [Remediation](stage-b2-remediation-plan.md)

**Status:** Stage B2 investigation baseline, 2026-12-20. No schema, record, or migration changes were made.
**Method:** compare unique `[Migration]` IDs, EF model snapshots, and live Local Validation `SELECT` metadata. Counts alone are not sufficient.

Inspected `main` `e3a89e43d`. Protected 2030 inspected read-only at HEAD `aef2d3b69`. Live LV databases `exits_platform` / `exits_pos` on 15533 / 15534. Secrets, connection strings, and row dumps are omitted.

## 1. Migration ID comparison

| Source | Platform unique IDs | POS unique IDs | Latest Platform | Latest POS |
|---|---|---|---|---|
| `main` source | **100** | **148** | `20261024075659_AddBranchScheduledOrderSettings` | `20261025202518_AddCustomerOrderPreferredFulfillment` |
| Protected 2030 source | **102** | **148** | `20261130140000_AddPersonalContactSoftDelete` | same as `main` |
| Live LV applied history | **102** | **148** | same as 2030 | same as `main` |

Stage A2 recorded POS source as 147. Unique ID comparison shows **148** on `main`, 2030, and LV. That earlier 147 figure was a counting error.

Platform IDs present on 2030 and LV, absent from `main`:

- `20261130120000_AddPersonalUtangTransactionDate` — nullable `transaction_date` on `personal_debt_relationships` and `personal_utang_entries`
- `20261130140000_AddPersonalContactSoftDelete` — `is_deleted` NOT NULL default false, `deleted_at_utc`, `deleted_by_user_id` on `personal_contacts`

No Platform ID exists only on `main`. POS IDs match exactly across `main`, 2030, and LV. `main` has **no** missing POS migrations.

## 2. Table-name comparison

| Database | Snapshot tables | Live LV tables | Name diff |
|---|---|---|---|
| Platform `platform` + `catalog` | 87 + 10 = **97** | 87 + 10 = **97** | none |
| POS `pos` | **127** | **127** | none |

`public.__EFMigrationsHistory` is present on both LV servers and is not an EF `ToTable` mapping.

POS has **0** `personal_*` tables. Platform has **21** `personal_*` tables.

## 3. Live column and constraint drift

### Platform — confirmed

Live LV Personal columns that `main` snapshot does not map:

| Table | Columns on 2030 snapshot and LV | `main` snapshot |
|---|---|---|
| `platform.personal_contacts` | `is_deleted`, `deleted_at_utc`, `deleted_by_user_id` | absent |
| `platform.personal_debt_relationships` | `transaction_date` | absent |
| `platform.personal_utang_entries` | `transaction_date` | absent |

`deleted_by_user_id` has no foreign key.

Unique index `ux_personal_contacts_owner_active_email` is still `(owner_user_identity_id, email) WHERE email IS NOT NULL AND status = 'Active'` on LV, `main`, and 2030. The 2030 soft-delete migration did not add `AND is_deleted = false`. Soft-deleted Active contacts can still occupy the unique email slot.

### POS — confirmed aligned

Live LV `pos.products` has `scope` NOT NULL and nullable `return_policy_returns_allowed`. Check `ck_products_scope` allows `OrganizationStandard` and `BranchLocal`. Customer-order payment checks include `ck_customer_orders_payment_method`, `ck_customer_orders_payment_status`, and `ck_customer_orders_payment_confirmation`.

Opaque POS customer correlation columns remain `linked_personal_public_user_id` and `platform_business_customer_id`. No cross-database FKs.

## 4. Startup migration behavior

`Program.cs` for Platform API and POS API contains no `Migrate()`. Non-Production Local Validation hosted services call `MigrateAsync` when Local Validation is enabled:

- Platform `LocalValidationHostedService`
- POS `PosLocalValidationHostedService`

Production plus Local Validation enabled is forbidden. Integration and BackupRestore tests migrate disposable Testcontainers databases. Those tests must never target 15533 / 15534.

Whether `main` Platform API startup against LV history IDs that `main` does not contain throws was **not** runtime-proven in B2. EF typically ignores unknown applied IDs. Shared LV volumes plus 2030-applied Personal migrations remain a reconciliation blocker.

## 5. Personal dependencies on Platform identity

Live LV: **39** foreign keys on `personal_*` tables. Most identity columns reference `platform.platform_users`. Intra-Personal FKs stay inside the Personal graph. Two organization FKs exist:

- `personal_organization_connection_blocks.organization_id` → `organizations`
- `personal_utang_migration_batches.destination_organization_id` → `organizations`

`personal_feature_definitions` has no identity FK.

Related Platform tables that are **not** `personal_*` but participate in Consumer/org linking: `customer_link_requests`, `linked_customer_app_users`, `business_customers`.

## 6. Live row counts (SELECT only, no personal data)

| Object | Count |
|---|---|
| `platform.platform_users` | 26 |
| `platform.personal_contacts` | 18 |
| `platform.personal_todos` | 20 |
| `platform.personal_debt_relationships` | 14 |

These are Local Validation test rows. A2-D09 remains awaiting owner: current users are test users.

Both LV servers: `max_connections = 100`. Persistence DI uses `UseNpgsql(connectionString)` with no explicit pool-size override.

## 7. Consumer table-by-table ownership matrix

Current persistence is Platform. Recommended future owner is **not approved**. B2 records the matrix only.

| Table | Current DB | Current identity FKs | Recommended future owner | Notes |
|---|---|---|---|---|
| `personal_account_settings` | Platform | `user_identity_id` → users | Consumer DB | Opaque user ID |
| `personal_addresses` | Platform | `user_identity_id` → users | Consumer DB | |
| `personal_connection_requests` | Platform | requester/target users; requester contact | Consumer DB | |
| `personal_contacts` | Platform | owner/linked/resolved users | Consumer DB | LV has 2030 soft-delete columns |
| `personal_debt_relationships` | Platform | creditor/debtor/ledger-owner users; contacts | Consumer DB | LV has `transaction_date` |
| `personal_feature_definitions` | Platform | none | Consumer DB or Platform catalog | Owner decision with A2-D05 |
| `personal_feature_entitlements` | Platform | `personal_user_id` → users | Consumer DB | |
| `personal_in_app_notifications` | Platform | recipient user | Consumer DB | |
| `personal_notification_deliveries` | Platform | recipient user; notification; reminder | Consumer DB | |
| `personal_organization_connection_blocks` | Platform | personal user; organization | Consumer DB with opaque org ID | Replace org FK |
| `personal_reminders` | Platform | creator user; relationship | Consumer DB | |
| `personal_reward_balances` | Platform | personal user | Consumer DB | |
| `personal_reward_claims` | Platform | personal user | Consumer DB | |
| `personal_reward_transactions` | Platform | personal user | Consumer DB | |
| `personal_shared_utang_preferences` | Platform | owner/counterparty users | Consumer DB | |
| `personal_todos` | Platform | owner user | Consumer DB | |
| `personal_user_profiles` | Platform | user | Consumer DB; display profile may stay dual-read during split | |
| `personal_utang_entries` | Platform | creator/resolver users; relationship | Consumer DB | LV has `transaction_date`; Loan/Adjustment notes required in domain |
| `personal_utang_invitations` | Platform | inviter/accepter users; contact; relationship | Consumer DB | |
| `personal_utang_migration_batches` | Platform | owner user; destination org | Split contract | Personal source + org destination |
| `personal_utang_migration_items` | Platform | batch | Follow batch owner | |

Stay on **Platform identity DB** (recommended, not approved): `platform_users`, credentials, `platform_auth_sessions`, `account_profiles`, organizations, memberships, invitations, plans, subscriptions, entitlements, `customer_link_requests`, `linked_customer_app_users`, `business_customers`.

Stay on **POS DB**: all 127 `pos` tables, including customer orders, sales, inventory, and business credit. POS already stores opaque Personal / Platform customer IDs.

Future BNPL / Loan / Pawn / Service Pro databases remain independent. No operational extraction in B2.

## 8. FK replacement strategy (recommendation only)

1. Reconcile `main` vs 2030 Personal migrations before any copy or split.
2. Replace intra-database FKs to `platform_users` with opaque `uuid` identity references. No cross-database FKs.
3. Keep Personal-to-Personal FKs inside the Consumer database.
4. Replace organization FKs on Personal tables with opaque organization IDs and application checks.
5. Index owner / recipient identity columns used by list endpoints. Many current lists are unpaged.
6. Paginate Consumer contact, Utang lent/borrowed, and Todo lists before millions of registered users. No capacity claim is made; no load test was run.
7. Size connection pools against measured `max_connections` and concurrent API hosts. Current LV limit is 100; no production measurement exists.
8. Backup/restore each future database independently. Current tooling already dumps Platform and POS separately.
9. Keep transaction boundaries inside one database. Cross-app workflows use APIs and idempotent contracts.

## 9. Clean initialization versus preserving test data

**Recommendation (not executed):** after owner approval, prefer **clean initialization** of a future Consumer database and a Platform database without Personal operational tables. A2-D09 records that current users are test users. Preserving LV Personal rows would copy 2030-only columns, 39 identity FKs, and unreconciled migration history.

If the owner later requires Local Validation continuity, extract only after `main` contains the accepted Personal migrations and the unique contact-email index is reviewed for soft-delete.

Do not reset volumes, apply migrations to existing databases, or copy 2030 over `main` without a separate owner decision.

## 10. Unresolved schema blockers

1. `main` Platform source is two Personal migrations behind 2030 and live LV.
2. Shared LV volumes already applied those 2030 migrations.
3. `main` EF model does not map the extra Personal columns.
4. Soft-delete unique-email index does not exclude `is_deleted`.
5. Owner has not chosen port-forward of 2030 migrations, a new `main` migration, or an authorized LV rebuild.
6. Dedicated Consumer database remains pending (A2-D05 / B0-D10).
