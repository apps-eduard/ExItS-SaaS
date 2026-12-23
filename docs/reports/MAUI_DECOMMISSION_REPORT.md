# Legacy .NET MAUI Decommissioning Report (Stage M-3.1.2)

- **Status:** Complete. Independently accepted on `fix/m3-pos-checkout-concurrency` (`f67aadbce`, `M312_INDEPENDENT_ACCEPTANCE.md` `PASS`) and integrated onto `integration/b6-storage` in Stage B6.2 (`93a8bffb2`). Stage B6.3 independent acceptance is **PASS**. Stage B6.4 merged the accepted tree into `main` at `07c59f002`. B6 closure remains pending Agent 2 independent verification of B6.4.
- **Date:** 2026-12-23
- **Owner Architecture Decision:** `.NET MAUI` was an abandoned initial application attempt. All MAUI-specific components are permanently removed from the active ExItS solution. The sole supported ExItS application architecture is **React/TypeScript Web/PWA with `.NET` backend APIs and PostgreSQL**.
- **Pre-M-3.1.2 Baseline Commit:** `a0b8a7d2a574c8e87b283b2d984689a0265c9f55` (historical Git history preserved intact; zero history rewrites).
- **Part A Decommissioning Commit:** `201dacbf8fd5415b0f4e66beadcc324b82b6487b` (`refactor(portfolio): decommission legacy .NET MAUI local store and offline dispatchers`, `81` files changed, `+492 / -17,200` lines).
- **Part B Backend Remediation Commit:** `208982338ba41778e08b503eed8736ef65378943` (`fix(pos): harden idempotency query canonicalization and sale replay validation`, `8` files changed, `+978 / -45` lines).
- **Canonical Docs & Governance Commit:** `e26f3c92801491e01131a4a40aa0326f67af7a3f` (`docs(pos): record M-3.1.2 backend remediation and owner MAUI decommissioning decision`).

---

## 1. Repository-Wide MAUI Dependency & Component Inventory

A repository-wide audit of projects, `.slnx` entries, `Directory.Packages.props`, `global.json`, workloads, C# client libraries, OAuth schemes, deployment CLI validators, PowerShell launchers, Docker configs, tests, and canonical docs found no remaining `.NET MAUI` UI host (previously removed in `ADR-024`), but identified **four active MAUI-exclusive subsystems** still compiled inside `ExItS.slnx`:

1. **`src/Products/PinoyBusinessPOS/ExItS.PinoyBusinessPOS.LocalStore/`** (`Microsoft.Data.Sqlite` schema v9 local outbox and encrypted local projections built exclusively for the retired MAUI Android app).
2. **C# MAUI `IOfflineOperationDispatcher` classes** inside `ExItS.PinoyBusinessPOS.ApiClient` and **20 MAUI-only local-SQLite sync/outbox/diagnostics classes** inside `ExItS.PinoyBusinessPOS.Application` (`OfflineQueueProcessor`, `OfflineReconnectAutoSyncService`, `AesGcmLocalPayloadProtector`, `*OfflineSyncService`, `Local*Abstractions`, `LocalValidationClientOptions`, etc.).
3. **Native custom URI OAuth return scheme** (`exitspos://auth/callback`) in `ExItS.Platform.Application/Identity/ExternalAuthReturnUrl.cs`.
4. **MAUI/Android deployment & closeout gates** (`MauiApiBaseUrl`, `AndroidEnvironmentValidator`, `--maui-api`, `--android-release`, `--android-interactive`, `R-109`, `R-129`, `MAUI-HTTPS`) in `ExItS.Deployment`, `ExItS.Deployment.Cli`, and launcher/Docker environment templates.

---

## 2. Removed MAUI-Specific Components (`Commit 201dacbf8f`)

| Category | Removed Paths / Identifiers | Verification |
| --- | --- | --- |
| **MAUI SQLite Project (`11` files)** | Entire `src/Products/PinoyBusinessPOS/ExItS.PinoyBusinessPOS.LocalStore/` (`ExItS.PinoyBusinessPOS.LocalStore.csproj`, `LocalDatabaseConnectionFactory`, `LocalDatabaseMigrator`, `LocalDatabasePathProvider`, `LocalStorageContextProvider`, `OfflineOperationQueue`, `SqliteCashSaleOfflineStore`, `SqliteConnectedSupplierOfflineStore`, `SqliteCustomerCreditOfflineStore`, `SqliteLocalProductCatalogStore`, `SqlitePaymentOfflineStore`); removed from `ExItS.slnx` (and deduplicated `/src/Products/` folder entry) and `tests/ExItS.PinoyBusinessPOS.UnitTests.csproj`. | `MauiDecommissionArchitectureTests.SolutionAndRepository_MustNotContainLegacyMauiOrLocalStoreProjects` |
| **NuGet Packages & Transitive Native SQLite** | Removed `<PackageVersion Include="Microsoft.Data.Sqlite" Version="10.0.11" />` from `Directory.Packages.props`. | `dotnet list ExItS.slnx package --include-transitive`: **0** `Maui`, `Sqlite`, or `SQLitePCLRaw` packages; closes `R-129` (`NU1903`). |
| **C# MAUI Offline Dispatchers (`ExItS.PinoyBusinessPOS.ApiClient`)** | Deleted `CustomerCreditOfflineDispatchers.cs`, `PaymentOfflineDispatchers.cs`, `PersonalOfflineDispatchers.cs`, `SaleCheckoutOfflineDispatcher.cs`, `CatalogProductCreateOfflineDispatcher.cs`; removed `DevOfflineProbeDispatcher` from `PosOfflineProbeClient.cs`; removed `AddOfflineOperationDispatchers()` from `ApiClient/DependencyInjection.cs`. | `MauiDecommissionArchitectureTests.ApplicationAndApiClient_MustNotContainLegacyMauiClientQueueOrCustomUriScheme` |
| **MAUI-Only Local Sync & Queue Classes (`ExItS.PinoyBusinessPOS.Application`, `20` files)** | Deleted `LocalStorageAbstractions.cs`, `LocalCustomerCreditAbstractions.cs`, `LocalPaymentOfflineAbstractions.cs`, `LocalCashSaleOfflineAbstractions.cs`, `LocalProductCatalogAbstractions.cs`, `ConnectedSupplierOfflineAbstractions.cs`, `OfflineQueueAbstractions.cs`, `OfflineQueueProcessor.cs`, `OfflineReconnectAutoSyncService.cs`, `OfflineRetryClassifier.cs`, `AesGcmLocalPayloadProtector.cs`, `OfflinePayloadBinding.cs`, `CustomerCreditOfflineSyncService.cs`, `PaymentOfflineSyncService.cs`, `CashSaleOfflineSyncService.cs`, `LocalSellingCatalogSyncService.cs`, `LinkedSupplierProductSyncService.cs`, `LocalValidationClientOptions.cs`, `OrganizationSupportDiagnosticsProvider.cs`, `PersonalSupportDiagnosticsProvider.cs`, `SupportDiagnosticsSyncRetry.cs`; simplified `PosSyncStatusService.cs` and `AuthenticationService.cs`. | Full `ExItS.slnx` Release build `0` errors; `ExItS.ArchitectureTests` `235/235` passed. |
| **MAUI-Exclusive Unit Tests (`11` files)** | Deleted `PersonalRelationshipCreateOfflineDispatcherTests.cs` (`ApiClient.Tests`) and `LocalStoreFoundationTests.cs`, `OfflineQueueAndProcessorTests.cs`, `CustomerCreditOfflineStoreTests.cs`, `PaymentOfflineStoreTests.cs`, `CashSaleOfflineStoreTests.cs`, `ConnectedSupplierOfflineStoreTests.cs`, `LocalSellingCatalogSyncTests.cs`, `OfflinePayloadBindingTests.cs`, `SupportDiagnosticsProviderTests.cs`, `LocalValidationClientModeTests.cs` (`POS.UnitTests/Offline/`). | Remaining `2,354` `POS.UnitTests` + `67` `POS.ApiClient.Tests` pass `100%`. |
| **Native Custom URI Scheme** | Removed `exitspos://auth/callback` from `src/Platform/ExItS.Platform.Application/Identity/ExternalAuthReturnUrl.cs`; added rejection test in `ExternalAuthReturnUrlTests.cs`. Stage B6.4 hygiene also removed the unused `PosExternalAuth.CallbackUrl` constant from `AuthModels.cs`. | `ExternalAuthReturnUrlTests` + `MauiDecommissionArchitectureTests`. |
| **Deployment CLI, Launchers & Docker Env Templates** | Removed `MauiApiBaseUrl`, `AndroidEnvironmentValidator`, `--maui-api`, `--android-release`, `--android-interactive`, `R-109`, `R-129`, `MAUI-HTTPS` from `ExItS.Deployment` (`DeploymentCore.cs`, `CommercialMvpCloseout.cs`), `ExItS.Deployment.Cli/Program.cs`, and `ExItS.Deployment.Tests`; cleaned MAUI flags/comments in `Start-LocalValidation.ps1`, `Start-ReactIntegrationLocalValidation.ps1`, `deploy/docker/*.example`, `compose.production.yaml`, `PosRootEndpoints.cs`, and `PosSecurityPipeline.cs`. Stage B6.4 hygiene also removed leftover `--maui-api` / `EXITS_MAUI_POS_API_BASE_URL` from `ops/deploy/Invoke-ExItsDeploy.ps1` and `ops/deploy/templates/pilot.env.example`. | `ExItS.Deployment.Tests` `38/38` passed. |

---

## 3. Retained Shared Functionality (Required by Supported Web/PWA Products)

Nothing required by supported React/TypeScript Web/PWA applications, `.NET` backend APIs, PostgreSQL persistence, or C# HTTP contract test suites was removed:

1. **Extracted & Retained Shared Backend/Contract Types (`ExItS.PinoyBusinessPOS.Application`):**
   - `Abstractions/IPosIdempotencyService.cs` (`IPosIdempotencyService`, `PosIdempotencyHeaders`, `PosIdempotencyReplayResult`, `PosIdempotencySaveRequest`) — used by `PosIdempotencyService` (`Infrastructure`) and all ~50 idempotent POS API endpoints (`PosIdempotencyEndpointHelper`).
   - `Abstractions/IDeviceIdentityProvider.cs` — used by `ApiClient` `PosCommercialHeaderHandler` for `X-Pos-Device-Id` header attachment.
   - `Offline/OfflineOperationTypes.cs` — canonical server idempotency operation-type constants (`sale.checkout`, `customer.create`, `credit.create`, `repayment.create`, `credit.due_date.clear`, `purchase_order.submit`, etc.) shared across POS API endpoints and PostgreSQL `pos.idempotency_records`.
2. **Retained Server-Side Web/PWA Offline Services (`ExItS.PinoyBusinessPOS.Application` & `Api`):**
   - `OfflinePriceAuthorityValidator`, `OfflinePriceAuthorityOptions`, `ServerSignedOfflineOperatingGrantIssuer`, `ServerSignedOfflineOperatingGrantValidator`, `PosSyncStatusService`, and `IPosOfflineProbeClient` / `PosOfflineProbeClient`.
3. **Retained C# HTTP API Clients (`ExItS.PinoyBusinessPOS.ApiClient` & `ExItS.PinoyLoanManager.ApiClient`):**
   - `PosSaleClient`, `PosCustomerClient`, `PosExpenseClient`, `PosPurchaseOrderClient`, `PosCustomerOrderClient`, `PosCatalogClient`, `PosSupplierClient`, `PosInventoryClient`, `PosShiftClient`, `PosReturnClient`, `PosReportClient`, `PosPlatformAccessClient`, `PosCommercialHeaderHandler`, and `PinoyLoanManager.ApiClient` — exercised by `ExItS.PinoyBusinessPOS.ApiClient.Tests` (`67/67`), `ExItS.PinoyBusinessPOS.IntegrationTests` (`568/568`), and `ExItS.ArchitectureTests` (`235/235`).
4. **Retained Web/PWA Client Offline Engines (Untouched):**
   - IndexedDB (`idb`) outbox, `outbox-processor.ts`, and B6 crash-safe checkout recovery journal in `ExItS.PinoyBusinessPOS.Web` (`2031`) and `ExItS.PinoyBusinessPOS.React` (`5178`/`5177`), plus `ExItS.PinoyOne.Web` (`2130`).

---

## 4. Build, Dependency & Solution Test Evidence

- **Workloads Required:** None (`dotnet build ExItS.slnx -c Release` succeeds on standard `.NET SDK 10.0.302` without `maui`, `maui-android`, or Android SDK workloads: `0` errors).
- **Transitive Package Audit (`dotnet list ExItS.slnx package --include-transitive`):** `0` matches for `Maui`, `Sqlite`, or `SQLitePCLRaw`.
- **Full 12-Project `ExItS.slnx` Automated Suite (`5,317 / 5,317` passed, `0` failed, `0` skipped):**
  - `ExItS.ArchitectureTests`: `235 / 235` (including `3` new `MauiDecommissionArchitectureTests`)
  - `ExItS.Platform.UnitTests`: `1,490 / 1,490`
  - `ExItS.PinoyBusinessPOS.UnitTests`: `2,354 / 2,354`
  - `ExItS.PinoyBusinessPOS.ApiClient.Tests`: `67 / 67`
  - `ExItS.Deployment.Tests`: `38 / 38`
  - `ExItS.BackupRestore.Tests`: `14 / 14`
  - `ExItS.LocalValidation.Supervisor.Tests`: `3 / 3`
  - `ExItS.PinoyLoanManager.UnitTests`: `13 / 13`
  - `ExItS.PinoyBuyNowPayLater.UnitTests`: `70 / 70`
  - `ExItS.PinoyPawnManager.UnitTests`: `5 / 5`
  - `ExItS.PinoyBusinessPOS.IntegrationTests` (Testcontainers PostgreSQL 18): `568 / 568`
  - `ExItS.Platform.IntegrationTests` (Testcontainers PostgreSQL 18): `460 / 460`
