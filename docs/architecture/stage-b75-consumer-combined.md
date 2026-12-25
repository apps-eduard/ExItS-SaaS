# Stage B7.5 — Combined Consumer API and financial workflows

[Project state](../../PROJECT_STATE.md) | [B7.3 Consumer API](stage-b73-consumer-api.md) | [B7.1 foundation](stage-b7-consumer-database-foundation.md) | [B7.5 report](../reports/STAGE-B75-consumer-combined.md) | [Cutover preparation](../runbooks/b75-consumer-combined-cutover-prep.md)

**Status:** Combined architecture implemented on `integration/b75-consumer-combined`. Independent acceptance is pending. Runtime cutover, `main` merge, and B8 are not authorized.
**Accepted inputs:** B7.3.2D `1dc99d18dcdb8b581c0bca252dc9f73f512bb96b` (`origin/integration/b732-consumer-hardening`) and B7.4.1 `27b837a0cd87dcfa31a61126e45066c2f5618bd1` (`origin/feat/b74-consumer-workflows`).
**Merge:** history-preserving merge `6ee1a4c79727c87b8e82eaccc82b25d0a340cb25`.
**Implementation:** `6904d32420033de12c64317992993caab43d5598`.

## Combined runtime

| Host | Database | Combined B7.5 role |
|---|---|---|
| Platform API | `ExItS_Platform` / `exits_platform` | Identity, organizations, commercial destination writes, saga orchestration, inbound Consumer workflow events |
| Consumer API | `ExItS_Consumer` / `exits_consumer` | Personal operational HTTP, source reservation/disposition, organization-block authority, Consumer outbox dispatch |
| POS API | `ExItS_PinoyBusinessPOS` / `exits_pos` | Opaque customer projection only. No Consumer database access and no POS ledger writes from Utang migration |

When `ConsumerWorkflows:BaseUrl` is configured, Platform registers the authenticated HTTP Consumer workflow bridge and the Consumer organization-block probe. When that setting is absent, Platform keeps the accepted Platform-local B7.4 workflow path.

Pinoy One still calls `/api/v1/personal/*`. This package does not change Pinoy One base URLs, live routing, protected 2030, 5178, 5177, or Local Validation.

## Migration chain

Consumer migrations, identities preserved:

1. `20261224023402_InitialConsumerBaseline`
2. `20261224082046_AddConsumerSupportingIndexes`
3. `20261224132237_AddConsumerWorkerLeases`
4. `20261224132949_AddB74ConsumerWorkflowOutbox`
5. `20261225034051_AddB732BConsumerProfilePhotosAndContactEmailUniqueness`

Platform keeps `20261224132919_AddB74PlatformWorkflowOutbox` as the latest Platform migration. Combined `ConsumerDbContext` Designer and snapshot files include worker leases, workflow outbox/inbox, and B7.3.2B photo/email uniqueness so `HasPendingModelChanges() == false`.

Accepted B7.3.2D databases that already applied the photo migration without the B7.4 outbox receive the pending outbox migration on upgrade. No accepted migration identity was rewritten.

## Service-to-service contract

Consumer internal routes live under `/api/v1/internal/workflows/*`. Platform inbound receipt is `POST /api/v1/platform/internal/workflows/consumer-events`.

Required controls:

- Shared secret of at least 32 characters, compared with SHA-256 constant-time equality.
- Header-only service names are rejected.
- Allowlisted callers: Platform `platform-api` / `platform-worker` toward Consumer; Consumer `consumer-api` / `consumer-worker` toward Platform.
- Operation scopes on `X-ExItS-Internal-Scope`.
- HTTPS outside Development and Testing.
- Current token plus `PlatformAuth:InternalServiceTokenPrevious` for rotation.
- Unauthenticated internal probes remain isolated from authenticated service capacity.
- Bounded concurrency and fail-closed behavior from B7.3.2D remain in force.

mTLS is a reverse-proxy / production-cutover requirement. In-process B7.5 authentication is the accepted token, service identity, scope, HTTPS, and rotation model.

## Financial integrity

Personal Utang to Business credit migration writes `platform.business_customers`, `platform.credit_customers`, and `platform.business_credit_opening_balances`. POS tables are not written. Destination commit without confirmed source disposition remains recoverable and never reports success early. Ambiguous destination conflicts stay in manual reconciliation.

## Explicit exclusions

No production cutover, no production data migration, no live Pinoy One routing change, no Local Validation mutation, no protected 2030 change, no Stage C Business frontend change, no `main` merge, and no B8 start.
