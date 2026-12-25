# Stage B7.3 — Dedicated Consumer API

| Field | Value |
|---|---|
| Status | B7.3.2A security & identity hardening implemented on `fix/b732-consumer-security` (`c5364ec79`). Stop for B7.3.2 integration and independent re-acceptance. Do not merge to `main`. |
| Date | 2026-12-25 |
| Foundation baseline | `580e33db7e06ed6050884667e68d17d41584280a` |
| Initial B7.3 commits | feature `b173978d6ec12479f6748f8fc6ac8c4c590d967e`; docs `990a40b6b9efcb84ff092a1f26edfcb1c79beee3` (independent acceptance **FAIL**) |
| B7.3.1 remediation commits | `7ce1be31c53074f9ccaf787cb71e47a8749e4776`; docs `a7d40ff31d9911feef50b3488d219e02105dadf0` (`C1`, `H4` PASS; `H1`–`H3`, `H5`, `M1` FAIL) |
| B7.3.2A security commit | `c5364ec79d4f5b176e6f42efb02a75be9c203cbb` on `fix/b732-consumer-security` |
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

Migration `20261224132237_AddConsumerWorkerLeases` adds reminder/todo lease columns, todo reminder attempt count, and unique `delivery_key`. Production APIs must not migrate on startup. Migrations still run as the owner role.

## Verification (B7.3.1 Remediation)

- Red-phase audit reproduction (`B731AuditFindingsReproductionTests`, 5 tests): **5/5 FAILED** on un-remediated HEAD `990a40b6b9efcb84ff092a1f26edfcb1c79beee3`, **5/5 PASSED** after remediation.
- `dotnet restore ExItS.slnx`: PASS.
- `dotnet build ExItS.slnx -c Release --no-restore --no-incremental`: **0 errors, 98 warnings** (0 warnings in `src/Consumer/*`).
- Solution Release tests: `ExItS.Consumer.IntegrationTests` **25/25** (including `B731LivePlatformConsumerInteropTests` spawning real `ExItS.Platform.Api` + `ExItS.Consumer.Api` on separate `postgres:18` containers, 20-way concurrent settlement + 12-way concurrent entry conservation, 6-worker 46-item load + crashed-lease recovery, and PostgreSQL 18 `pg_dump`/`pg_restore` roundtrip), `ArchitectureTests` **238/238**, `BackupRestore` **14/14**, `Deployment` **41/41**, `LocalValidation.Supervisor` **3/3**, `Platform.Unit` **1,490/1,490**, `PinoyBusinessPOS.Unit` **2,354/2,354**, `ApiClient` **67/67**, `PinoyBuyNowPayLater.Unit` **70/70**, `PinoyLoanManager.Unit` **13/13**, `PinoyPawnManager.Unit` **5/5**, `PosCheckoutConcurrencyAndReliabilityTests` **17/17**, Pinoy One API Vitest **83/83** (19 files).
- Live disposable PostgreSQL **18**: owner provision, migrate, rollback to `20261224082046_AddConsumerSupportingIndexes`, reapply `20261224132237_AddConsumerWorkerLeases`, and `pg_dump`/`pg_restore` verification PASS; 21 personal tables; 0 cross-owner FKs.
- Portfolio independence: `SourceTreeStructureArchitectureTests` and `ConsumerApiArchitectureTests` PASS; no foreign nested product tree.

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

## Security limitations & B7.5 Integration Dependencies

Platform remains the session and login authority. B7.3.2 branch integration (`fix/b732-consumer-security` + `fix/b732-consumer-persistence` onto `feat/b73-consumer-api`), Stage B7.5 EF model snapshot reconciliation with `feat/b74-consumer-workflows` (`AddConsumerCrossServiceSagaPersistence`), Utang migration cross-service workload token wiring, and external push provider configuration (`IConsumerExternalNotificationSink`) remain pending before authorized cutover.

## Next

Integrate `fix/b732-consumer-security` and `fix/b732-consumer-persistence` onto `feat/b73-consumer-api` for B7.3.2 independent re-acceptance. Do not merge into `main`. Do not cut over runtime.
