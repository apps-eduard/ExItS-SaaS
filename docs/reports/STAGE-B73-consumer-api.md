# Stage B7.3 — Dedicated Consumer API

| Field | Value |
|---|---|
| Status | B7.3.2B (`H5` + `M1` persistence & API parity hardening) implemented and verified on `fix/b732-consumer-persistence` (based on `a7d40ff31d9911feef50b3488d219e02105dadf0`). Stop for B7.3.2 integration and independent re-acceptance. Do not merge to `main`. |
| Date | 2026-12-25 |
| Foundation baseline | `580e33db7e06ed6050884667e68d17d41584280a` |
| Initial B7.3 commits | feature `b173978d6ec12479f6748f8fc6ac8c4c590d967e`; docs `990a40b6b9efcb84ff092a1f26edfcb1c79beee3` (independent acceptance **FAIL**) |
| B7.3.1 remediation commits | `7ce1be31c53074f9ccaf787cb71e47a8749e4776`; docs `a7d40ff31d9911feef50b3488d219e02105dadf0` (`C1`, `H4` closed; `H1`–`H3`, `H5`, `M1` open) |
| B7.3.2B feature commit | `fbf8be14f022ac07f2fa7be0aa5f5b44fe3ebf7a` (`fix/b732-consumer-persistence`) |
| Runtime cutover | Not authorized. Platform Personal runtime remains. |

## Delivered capability

- Owner-authorized foundation merge of B7.1.1 into `main`.
- Shared identity, authorization, financial, idempotency, and recovery contracts frozen for Agent 2.
- Dedicated Consumer API host using `ConsumerDbContext` and `ExItS_Consumer`.
- Consumer-owned Personal operational routes compatible with Pinoy One cookie sessions (`.ExItS.Consumer.Session`, `__Host-ExItS.Consumer.Session`, `.ExItS.Platform.Auth`), `X-ExItS-Session-Token`, `PlatformSession`, and Personal Bearer access tokens (`POST /api/v1/platform/auth/introspect`), with strict account-class, org-binding, and enabled-identity enforcement (`H1`).
- Strict HTTP `200 OK` organization-existence and caller-authorization checks before writing `personal_blocked_organizations`, rejecting `400`/`403`/`404` as `404` and upstream `401`/`429`/`5xx`/malformed payloads as `503` with zero fabricated snapshots (`H2`).
- Platform Personal shared-ledger party XOR invariants, ledger-owner entry/settlement/close gates, pending-confirmation gates, settlement snapshot concurrency checks, sticky-ID replay idempotency, running `balanceAfter`, and currency-grouped pending+confirmed dashboard summaries (`C1`, `H4`).
- Full Platform Personal / Pinoy One route & DTO parity across `/me`, 36-field profile + photo + address mutations, people public profile, shared-utang preferences, contact link & delete-eligibility, connection expiry & reciprocal contacts, Utang invitations, relationship balance, manual reminder delivery, todo PUT/PATCH/versioned DELETE, notifications (`recent` array vs paged), blocked businesses `organizationDisplayName`, feature redeem, reward-points activity/ad-claims, `ads/eligibility` (`providerConfigured: false`), `201 Created` vs `200 OK` replay, and bounded pagination (`H5`, `M1`).
- Reminder/todo workers with durable leases (`lease_until_utc > utcNow` respected by sweeps), unresolved-failure vs recurring-delivery separation, `OnDueDate`/`BeforeDueDate`/`OneTime` terminal completion, `Audience` (`Self` vs `Counterparty`) routing, amount-free notification copy, Platform recipient eligibility suppression (`IsRecipientIdentityEligibleAsync`), todo `DeadLetter` audit rows, and explicit `IConsumerExternalNotificationSink` (`DisabledConsumerExternalNotificationSink` default; no fabricated push claims) (`H3`).
- Account lifecycle reports Platform login authority, retained Consumer rows, and no cascade delete.

## Explicit exclusions

Runtime cutover, Pinoy One base-URL switch, Platform `personal_*` map removal, Agent 2 saga/outbox work, Local Validation mutation, protected 2030 changes, Design System integration, Capacitor, and offline checkout.

## Persistence

- Migration `20261224132237_AddConsumerWorkerLeases` adds reminder/todo lease columns, todo reminder attempt count, and unique `delivery_key`.
- Migration `20261225034051_AddB732BConsumerProfilePhotosAndContactEmailUniqueness` (`B7.3.2B`) adds durable PostgreSQL profile photo columns (`profile_photo_content`, `profile_photo_content_type`, `profile_photo_size_bytes`, `profile_photo_sha256`, `profile_photo_updated_at_utc`) + `ck_personal_user_profiles_photo_size` (`<= 2 MB`) on `consumer.personal_user_profiles`, adds stored generated `normalized_email` (`NULLIF(lower(btrim(email)), '')`) on `consumer.personal_contacts`, reconciles pre-existing duplicate active emails without silent financial/contact loss (prioritizing ledger/connection/link-bearing contacts, refusing multi-ledger conflicts, backfilling missing phone, and soft-archiving unreferenced duplicates), and replaces `ux_personal_contacts_owner_active_email` with `(owner_user_identity_id, normalized_email) WHERE normalized_email IS NOT NULL AND is_deleted = FALSE AND status NOT IN ('Deleted', 'Archived')`.
- Production APIs must not migrate on startup. Migrations still run as the owner role.

## Verification (B7.3.2B Persistence & API Parity Hardening)

- Red-to-Green live reproduction (`B732BPersistenceAndParityTests`): **4/4 FAILED** on unmodified `a7d40ff31d9911feef50b3488d219e02105dadf0`; **5/5 PASSED** on `fix/b732-consumer-persistence` against live `ExItS.Platform.Api` + two separate `ExItS.Consumer.Api` host processes + disposable PostgreSQL **18** containers (`exits_consumer_app` least-privilege role), covering:
  - Authoritative Platform (`GET/PUT /api/v1/personal/identity` for `DisplayName`, `FirstName`, `LastName`, `Phone`) + Consumer (`personal_user_profiles` + `personal_user_addresses`) profile persistence across `PUT` -> `GET`, multi-instance reads, host restart, CSRF enforcement (`X-XSRF-TOKEN`), and Personal `Bearer` auth (`M1`).
  - Durable PostgreSQL profile photo storage (zero RAM dictionary) with magic-byte (`JPEG`/`PNG`/`WebP`), MIME-consistency, and `2 MB` size enforcement across multi-instance reads, host restart, safe replacement, authorization isolation, and PostgreSQL 18 `pg_dump` -> `pg_restore` + `RestoreValidator` (`M1`).
  - Database-enforced normalized active-email contact uniqueness across all non-deleted lifecycle statuses (`LocalOnly`, `Identified`, `Invited`, `Linked`), 12-way concurrent duplicate creation (`1` `201 Created` + `11` `409 Conflict` + `1` DB row), soft-delete + recreation + restore `409` conflict, and pre-index duplicate migration reconciliation + step-down rollback/reapply (`M1`).
  - Browser-cookie (with mandatory `X-XSRF-TOKEN` + `.ExItS.Consumer.Antiforgery` forwarding, zero `X-ExItS-Session-Token` synthesis) and Personal `Bearer` ExItS ID / QR contact resolution with accurate `400`/`401`/`403`/`404`/`503` status semantics and non-Personal target masking (`H5`).
- `dotnet restore ExItS.slnx` and `dotnet build ExItS.slnx -c Release --no-restore --no-incremental`: **0 errors, 98 pre-existing warnings** (0 warnings in `src/Consumer/*`, 0 new warnings).
- Release test suites: `ExItS.Consumer.IntegrationTests` **30/30**, `ExItS.ArchitectureTests` **238/238**, `ExItS.BackupRestore.Tests` **14/14**, `ExItS.Platform.UnitTests` **1,490/1,490**, targeted `ExItS.Platform.IntegrationTests` **20/20**, `ExItS.Deployment.Tests` **41/41**, `ExItS.LocalValidation.Supervisor.Tests` **3/3**, `ExItS.PinoyBusinessPOS.UnitTests` **2,354/2,354**, `ExItS.PinoyBusinessPOS.ApiClient.Tests` **67/67**, `ExItS.PinoyBuyNowPayLater.UnitTests` **70/70**, `ExItS.PinoyLoanManager.UnitTests` **13/13**, `ExItS.PinoyPawnManager.UnitTests` **5/5**, Pinoy One Web Vitest compatibility **46/46** (5 files).

## Security limitations & B7.5 Integration Dependencies

Development-stage Consumer API is not production-secure. Platform remains the session authority. Combined B7.3 (`AddConsumerWorkerLeases`) + B7.4 (`AddConsumerCrossServiceSagaPersistence`) EF snapshot reconciliation, authenticated service-to-service Platform internal recipient-eligibility endpoint (`/api/v1/platform/internal/identities/{userId}/eligibility`), Utang migration cross-service workload token wiring, and external push provider configuration (`IConsumerExternalNotificationSink`) are deferred to Stage B7.5 integration.

## Next

Independent re-acceptance of B7.3.1. Do not merge `feat/b73-consumer-api` into `main`. Do not cut over runtime.
