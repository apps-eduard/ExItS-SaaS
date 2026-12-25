# Stage B7.5 — Combined Consumer API and financial workflow integration

| Field | Value |
|---|---|
| Status | Implemented on `integration/b75-consumer-combined`. Ready for independent acceptance. Not merged to `main`. |
| Date | 2026-12-25 |
| Base | B7.3.2D `1dc99d18dcdb8b581c0bca252dc9f73f512bb96b` |
| Integrated branch | B7.4.1 `27b837a0cd87dcfa31a61126e45066c2f5618bd1` |
| Merge commit | `6ee1a4c79727c87b8e82eaccc82b25d0a340cb25` |
| Implementation commit | `6904d32420033de12c64317992993caab43d5598` |
| Runtime cutover | Not authorized |

## Delivered capability

- History-preserving merge of accepted B7.4.1 workflows onto accepted B7.3.2D Consumer API hardening.
- Combined Consumer EF model covering worker leases, workflow outbox/inbox, and B7.3.2B photo/email uniqueness.
- Authenticated Consumer internal workflow endpoints and Platform inbound Consumer-event receipt.
- HTTP Consumer workflow bridge, Consumer outbox worker, and Consumer organization-block probe.
- Combined-host verification of conservation, idempotent replay, contact-only migration, concurrent reservation, destination-commit/source-failure recovery, duplicate event delivery, customer-link accept/unlink, organization blocking, and suspended-recipient ineligibility.

## Semantic resolutions

The merge produced no text conflicts. Combined Designer/snapshot files were regenerated over the merged `ConsumerDbContext`. Runtime registration, identity adapters, endpoint maps, workers, and restore validation were joined rather than taking one branch wholesale.

B7.4 dual-database harnesses remain in `ExItS.Platform.IntegrationTests` so accepted B7.4 tests are not rewritten. `ExItS.Consumer.CrossService.IntegrationTests` covers the combined hosts.

## Migration inventory

Consumer:

1. `20261224023402_InitialConsumerBaseline`
2. `20261224082046_AddConsumerSupportingIndexes`
3. `20261224132237_AddConsumerWorkerLeases`
4. `20261224132949_AddB74ConsumerWorkflowOutbox`
5. `20261225034051_AddB732BConsumerProfilePhotosAndContactEmailUniqueness`

Platform latest: `20261224132919_AddB74PlatformWorkflowOutbox` (103 Platform migrations).

## Verification

Release `ExItS.slnx` non-incremental build: **0 errors, 98 warnings** (accepted baseline; 0 new warnings).

Targeted Release tests, disposable PostgreSQL 18, `LocalValidation:Enabled=false` where security is verified:

- `ExItS.Consumer.CrossService.IntegrationTests`: **14/14 PASS**
- `ExItS.Consumer.IntegrationTests`: **56/56 PASS**
- `B732DFinalSecurityRemediationTests`: **3/3 PASS**
- `ExItS.ArchitectureTests`: **238/238 PASS**
- `ExItS.BackupRestore.Tests`: **18/18 PASS**
- B7.4 Platform workflow classes: **31/31 PASS**
- `B74UtangMigrationSagaDomainTests`: **2/2 PASS**
- POS credit / linked-customer regressions: **32/32 PASS**

## Deferred

- R-227 pagination and bounded Personal lists: pre-production / B8.
- Live Pinoy One routing to Consumer API: authorized cutover.
- Production data migration and Platform `personal_*` removal: authorized cutover.
- mTLS at the reverse proxy: production cutover.
- Multi-replica pool division / PgBouncer: operational sizing beyond the existing R-221 single-replica budget.
- B8 combined-client retirement.

## Explicit exclusions

No new third-party dependencies in product hosts. No MAUI restoration. No protected 2030, Local Validation, Stage C, or accepted source-branch mutation. No force push. No `main` merge.
