# Stage B7.3 — Dedicated Consumer API

| Field | Value |
|---|---|
| Status | B7.3.2C consolidated security (`B7.3.2A`) & persistence (`B7.3.2B`) hardening on `integration/b732-consumer-hardening` (base `a7d40ff31d9911feef50b3488d219e02105dadf0`). Stop for independent re-acceptance. Do not merge to `main`. |
| Date | 2026-12-25 |
| Foundation baseline | `580e33db7e06ed6050884667e68d17d41584280a` |
| Initial B7.3 commits | feature `b173978d6ec12479f6748f8fc6ac8c4c590d967e`; docs `990a40b6b9efcb84ff092a1f26edfcb1c79beee3` (independent acceptance **FAIL**) |
| B7.3.1 remediation commits | `7ce1be31c53074f9ccaf787cb71e47a8749e4776`; docs `a7d40ff31d9911feef50b3488d219e02105dadf0` (`C1`, `H4` closed; `H1`–`H3`, `H5`, `M1` open) |
| B7.3.2A security commits | feature `c5364ec79d4f5b176e6f42efb02a75be9c203cbb`; docs `72477b9183a4d4fb0032b81e949eab3c221d649e` (`fix/b732-consumer-security`) |
| B7.3.2B persistence commits | feature `fbf8be14f022ac07f2fa7be0aa5f5b44fe3ebf7a`; docs `b63d5b56310bb9e0d0a7944858a0de5740437cdd` (`fix/b732-consumer-persistence`) |
| B7.3.2C consolidation merges | B7.3.2A merge `d3ba7c137c0122f6705e0170e9cced6b2fdf12a0`; B7.3.2B+B7.3.2C consolidation merge `e96272408e4ea5ef586967d5209f9b289efa56fb` (`integration/b732-consumer-hardening`) |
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

## Security Hardening & Verification (B7.3.2A — `fix/b732-consumer-security`)

- **Authentication & Host/Session Isolation (`H1`):**
  - Eliminated inferred `"Personal"` fallback classification, `DeterministicProfileId`, and username-heuristic staff detection; `IntrospectPlatformAccessToken` now emits authoritative `accountClass`, `accountProfileId`, `homeOrganizationId`, `email`, and `publicUserId`, and `HttpPlatformIdentityClient` requires authoritative `"Personal"` + active profile + `homeOrganizationId == null` + application binding (`consumer` or `legacy`).
  - Added Stage B3 `ConsumerApplicationHostRegistry` + `ConsumerApplicationCookieBoundaryMiddleware` rejecting Business (`pos.exits.localhost`) and Admin (`admin.exits.localhost`) hosts, stripping `.ExItS.Business.*` and `.ExItS.Admin.*` cookies, rejecting `business.*` and `admin.*` opaque session tokens, and rejecting legacy `.ExItS.Platform.Auth` cookies/tokens on isolated Consumer hosts.
  - Added `ConsumerForwardedHeaders` (disabled by default; clears `KnownProxies`/`KnownIPNetworks`; rejects `null` remote IP and untrusted proxy IPs) and removed all raw `X-Forwarded-Host` reads.
  - Validated all supplied credential slots (`Cookie`, `X-ExItS-Session-Token`, `Authorization: PlatformSession`, `Authorization: Bearer`), disabled `SocketsHttpHandler.UseCookies` on `HttpPlatformIdentityClient` to prevent cross-request cookie-jar poisoning, rejected conflicting or invalid secondary credentials (`401`/`403`), and matched Platform's expired-cookie + valid-Bearer behavior (`200 OK`).
  - Added `ConsumerBrowserAntiforgeryMiddleware` + `POST /api/v1/platform/antiforgery/validate` enforcing `X-XSRF-TOKEN` + application-scoped `.ExItS.*.Antiforgery` cookie + `Origin`/`Referer` validation on all cookie-authenticated `POST`/`PUT`/`PATCH`/`DELETE` mutations.
- **Authenticated Platform S2S Identity, Organization & Public-ID Contracts (`H2`, `H3`, `H5`):**
  - Implemented `PlatformInternalIdentityEndpoints` (`/api/v1/platform/internal/identities/{userId}/eligibility`, `/identities/{userId}/personal-identity`, `/users/{userId}/authorized-organizations`, `/users/{userId}/authorized-organizations/{organizationId}`, `/identities/resolve-public-id`) secured by SHA-256 `CryptographicOperations.FixedTimeEquals` S2S token verification (`503` unconfigured, `401` unauthorized).
  - Removed volatile `KnownDisabledIdentities` and `KnownPublicUserIds` caches completely; `IsRecipientIdentityEligibleAsync` defaults to fail-closed `false` and suppresses due reminders and todo notifications on any non-`200`, malformed, disabled, or non-Personal response across fresh Consumer instances.
  - Fixed `ConsumerReminderDeliveryWorker` to reject deprecated `Consumer:EnableWorkers` at startup and fixed `/auth/tokens` -> `/auth/token` + removed conditional setup assertions in `B731LivePlatformConsumerInteropTests`.
- **Red-to-Green Evidence (`c5364ec79d4f5b176e6f42efb02a75be9c203cbb`):**
  - Unmodified `a7d40ff31`: `B732ASecurityHardeningTests` **0/7 passed (`7/7 FAILED`)** and `B731LivePlatformConsumerInteropTests` **FAILED** (`PlatformAdministrator` Bearer token returned `200 OK`).
  - Remediated `c5364ec79`: `dotnet build ExItS.slnx -c Release --no-restore --no-incremental` **0 errors, 98 pre-existing warnings**; `ExItS.Consumer.IntegrationTests` **33/33 PASS** (`B732ASecurityHardeningTests` **7/7 PASS**); `ArchitectureTests` **238/238 PASS**; `Platform.UnitTests` **1,490/1,490 PASS**; `Platform.IntegrationTests` (targeted security/session/public-ID/token/antiforgery/governance) **38/38 PASS**; `PinoyBusinessPOS.UnitTests` **2,354/2,354 PASS**; `ApiClient.Tests` **67/67 PASS**; `BackupRestore.Tests` **14/14 PASS**; `Deployment.Tests` **41/41 PASS**; `LocalValidation.Supervisor.Tests` **3/3 PASS**; `PinoyBuyNowPayLater.UnitTests` **70/70 PASS**; `PinoyLoanManager.UnitTests` **13/13 PASS**; `PinoyPawnManager.UnitTests` **5/5 PASS** (`4,366` passed, `0` failed, `0` skipped).

## Consolidated Hardening & Verification (B7.3.2C — `integration/b732-consumer-hardening`)

- **Branch Consolidation (History Preserved):**
  - Integrated `fix/b732-consumer-security` (`72477b9183a4d4fb0032b81e949eab3c221d649e`, feature `c5364ec79d4f5b176e6f42efb02a75be9c203cbb`) and `fix/b732-consumer-persistence` (`b63d5b56310bb9e0d0a7944858a0de5740437cdd`, feature `fbf8be14f022ac07f2fa7be0aa5f5b44fe3ebf7a`) onto `feat/b73-consumer-api` (`a7d40ff31d9911feef50b3488d219e02105dadf0`) using `--no-ff` merges without rewriting commit history.
- **Semantic Conflict Resolutions & Cross-Branch Hardening:**
  - **Authoritative Classification + Boundary-Clean Hydration (`IPlatformAccessTokenRepository`, `AccessTokenUseCases`, `HttpPlatformIdentityClient`):** Extended `PlatformAccessTokenIntrospectionDto` with `FirstName`, `LastName`, `Phone` alongside B7.3.2A's authoritative `AccountClass`, `AccountProfileId`, `HomeOrganizationId`, `Email`, `PublicUserId`. Replaced B7.3.2A's `GET /api/v1/personal/profile` hydration (which wrote `platform.personal_user_profiles`) with B7.3.2B's `GET /api/v1/personal/identity`, maintaining `0` `platform.personal_user_profiles` writes during Consumer API operation.
  - **Dual-Mode Authenticated Profile Identity Updates & Partial-Patch Preservation (`PlatformInternalIdentityUseCases`, `PersonalIdentityContractEndpoints`, `PersonalIdentityContractUseCases`, `HttpPlatformIdentityClient`):** Aligned `UpdateInternalPersonalIdentity` partial-patch preservation (`request.Field ?? user.Field`, explicit `""` clearing optional fields, blank `DisplayName` -> `400`, `PublicUserId` + `QrPayload` allocation) with `ManagePersonalIdentityFields`. Enforced B7.3.2A credential-conflict (`401`), non-Personal/org-bound Bearer (`403`), active Platform role/profile (`403`), and active Personal profile (`403`) invariants on `/api/v1/personal/identity`.
  - **Cross-Database Profile Pre-Validation, Partial-Failure Compensation & Retry Convergence (`ConsumerRuntimeService`):** Pre-validates all Consumer profile/address field lengths, `YYYY-MM-DD` date format, visibility enum, and non-blank `DisplayName` before mutating `ExItS_Platform`. Captures prior Platform identity snapshot and executes compensating rollback on `ExItS_Platform` if `ExItS_Consumer` persistence fails, returning `503 consumer.persistence.unavailable` (**never** false `200 OK`) and converging cleanly on idempotent retry.
  - **Public-ID Resolution Error Mapping & Scope Guards (`HttpPlatformIdentityClient`, `PublicIdentityEndpoints`, `PublicIdentityUseCases`):** Fixed cross-branch error-code mismatch where `DomainErrorCodes.InvalidPublicUserId` (`"platform.public_user_id.invalid"`) fell through to `503` instead of `400 Bad Request`, while preserving B7.3.2A caller/target scope checks, `AuditOutcome.Denied` audit entries, and `"platform.antiforgery.invalid"` `400` propagation.
  - **Production S2S Secret Strength (`PlatformInternalIdentityEndpoints`, `Consumer.Api/Program.cs`):** Enforced minimum `32`-character non-whitespace `PlatformAuth:InternalServiceToken` (`503 platform.internal_auth.unconfigured` on Platform; fail-fast startup throw in Production on Consumer) with SHA-256 `CryptographicOperations.FixedTimeEquals` comparison (`401 platform.internal_auth.unauthorized` on wrong/missing header) and explicit non-wildcard `AllowedHosts` in Production.
- **Migration Inventory & Stage B7.5 Reconciliation Plan (`B7.4.1` Not Integrated Now):**
  - `ConsumerDbContext` (`HasPendingModelChanges() == false`): `3` migrations (`20261224064912_InitialConsumerFoundation`, `20261224132237_AddConsumerWorkerLeases`, `20261225034051_AddB732BConsumerProfilePhotosAndContactEmailUniqueness`).
  - `PlatformDbContext` (`HasPendingModelChanges() == false`): `102` migrations (zero new Platform migrations).
  - Accepted `feat/b74-consumer-workflows` (`27b837a0cd87dcfa31a61126e45066c2f5618bd1`, untouched) contains `20261224234500_AddConsumerCrossServiceSagaPersistence` branched from `20261224132237_AddConsumerWorkerLeases`. Because `B7.3.2B` (`consumer.personal_user_profiles` photo columns + `consumer.personal_contacts` normalized email index) and `B7.4.1` (`consumer.consumer_saga_*` / outbox tables) modify disjoint tables, Stage **B7.5** will reconcile `ConsumerDbContextModelSnapshot.cs` (`0` DDL conflict; verify sequential migration apply `Initial` -> `WorkerLeases` -> `SagaPersistence` -> `B732BProfilePhotos` and regenerate Designer snapshot on the final tip so `HasPendingModelChanges() == false`).
- **Targeted Release Verification (`integration/b732-consumer-hardening`):**
  - `dotnet build ExItS.slnx -c Release --no-restore --no-incremental`: **0 errors, 98 pre-existing warnings** (0 new warnings).
  - `ExItS.Consumer.IntegrationTests`: **42/42 PASS** (`0` failed, `0` skipped) on live `Platform.Api` + `Consumer.Api` host processes and disposable Testcontainers PostgreSQL **18** (`B732ASecurityHardeningTests` `7/7`, `B732BPersistenceAndParityTests` `5/5`, `B732CConsolidatedHardeningTests` `4/4`, `B731AcceptanceRemediationTests` `5/5`, `B731LivePlatformConsumerInteropTests` `1/1`, `ConsumerApiIntegrationTests` `10/10`, `ConsumerFoundationMigrationTests` `10/10`).
  - `ExItS.ArchitectureTests`: **238/238 PASS** (`0` failed, `0` skipped).
  - `ExItS.BackupRestore.Tests`: **14/14 PASS** (`0` failed, `0` skipped).
  - Targeted `ExItS.Platform.UnitTests` (`Identity|Personal|Authorization|AccessToken`): **480/480 PASS** (`0` failed, `0` skipped).
  - Targeted `ExItS.Platform.IntegrationTests` (`SessionIsolation|PublicIdentity|AccessToken|Antiforgery|PlatformDatabaseGovernance|ApiPersonalAccount`): **44/44 PASS** (`0` failed, `0` skipped).
  - Combined targeted verification total: **818 passed, 0 failed, 0 skipped**.

## Security limitations & B7.5 Integration Dependencies

Platform remains the session and login authority. Stage B7.5 integration with `feat/b74-consumer-workflows` (`27b837a0cd87dcfa31a61126e45066c2f5618bd1`, `AddConsumerCrossServiceSagaPersistence` EF snapshot reconciliation), Utang migration cross-service workload token wiring, and external push provider configuration (`IConsumerExternalNotificationSink`) remain pending before authorized cutover.

## Next

Stop and await independent acceptance of `integration/b732-consumer-hardening`. Do not merge into `main`, integrate `B7.4.1`, implement Stage `B7.5`, mutate Local Validation, or cut over runtime.
