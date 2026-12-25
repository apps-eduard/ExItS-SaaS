# B7.5 combined Consumer cutover preparation

This runbook prepares an authorized later cutover. It does **not** authorize production cutover, production data migration, live routing changes, Local Validation mutation, or `main` merge.

Use disposable PostgreSQL 18 only. Do not target Local Validation (`15533`/`15534`), protected 2030, 5178, or production.

## Deployment order

1. Provision separate Platform, Consumer, and POS PostgreSQL 18 databases and least-privilege roles.
2. Apply Platform migrations, including `20261224132919_AddB74PlatformWorkflowOutbox`.
3. Apply the combined Consumer migration chain through `20261225034051_AddB732BConsumerProfilePhotosAndContactEmailUniqueness`.
4. Apply POS migrations. Do not add Consumer or Platform foreign keys.
5. Start Platform API with identity, organization, and commercial routes.
6. Start Consumer API with `PlatformAuth:BaseUrl` and the shared S2S secret.
7. Set Platform `ConsumerWorkflows:BaseUrl` to the Consumer API origin.
8. Start POS API. Keep POS customer correlation on opaque public/business-customer IDs.
9. Keep Pinoy One and protected 2030 on the current Personal HTTP host until an authorized routing switch.

API processes must not call `Migrate()` on production startup.

## Configuration and secrets

| Setting | Host | Requirement |
|---|---|---|
| `ConnectionStrings:PlatformDatabase` | Platform | Platform database only |
| `ConnectionStrings:ConsumerDatabase` | Consumer | Consumer database only |
| `PlatformAuth:BaseUrl` | Consumer | Platform origin |
| `ConsumerWorkflows:BaseUrl` | Platform | Consumer origin; enables the HTTP bridge |
| `PlatformAuth:InternalServiceToken` | Platform and Consumer | At least 32 characters |
| `PlatformAuth:InternalServiceTokenPrevious` | Platform and Consumer | Optional rotation overlap |
| `ConsumerWorkers:Enabled` | Consumer | Required for outbox dispatch |
| `AllowedHosts` | Production hosts | Explicit, non-wildcard |
| HTTPS / forwarded headers | Production | Required for internal workflow calls |

Rotate by publishing the new token as current and the old token as previous, then removing previous after both hosts accept the new token. Do not commit secrets.

## Consumer API routing

Approved Pinoy One contracts remain `/api/v1/personal/me` and `/api/v1/personal/dashboard` against Consumer API with a Consumer host and Personal Bearer token. Live Pinoy One still targets Platform Personal HTTP. Changing that base URL is a cutover step.

## Data migration and reconciliation

- Prefer clean Consumer initialization unless the owner later authorizes extraction.
- After any later extraction, confirm Platform and Consumer dumps share one cutover generation id.
- Reconcile Personal Utang source balances to Business credit opening balances at `numeric(18,4)`.
- Confirm zero duplicate opening balances and zero POS ledger mutations.
- Leave `NeedsManualReconcile` batches for operator review. Do not report success before durable destination and source state are confirmed.

## Rollback

1. Stop the Consumer workflow bridge by clearing `ConsumerWorkflows:BaseUrl` if Platform-local Personal tables are still authoritative.
2. Point Pinoy One back to the last accepted Personal HTTP host.
3. Restore the paired Platform and Consumer dumps from the same generation.
4. Re-apply migrations only on disposable or restored rehearsal databases.
5. Keep 2030, 5178, and 5177 runnable until B8 authorization.

## Backup prerequisites

- Independent Platform, Consumer, and POS backup kinds.
- Consumer restore validation requires `outbox_messages` and `inbox_messages` after `20261224132949_AddB74ConsumerWorkflowOutbox`.
- Platform restore validation requires workflow outbox, inbox, operations, and account-lifecycle tables after `20261224132919_AddB74PlatformWorkflowOutbox`.
- Rehearse restore on disposable PostgreSQL 18 before any production backup window.
