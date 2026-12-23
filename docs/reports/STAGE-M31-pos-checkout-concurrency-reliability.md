# Stage M-3.1 / M-3.1.1 — POS Backend Checkout Concurrency and Acceptance Hardening

- **Status:** M-3.1 and M-3.1.1 acceptance hardening implemented and verified on `fix/m3-pos-checkout-concurrency` (awaiting independent re-acceptance and owner authorization; **not** merged into `integration/b6-storage` or `main`).
- **Baseline:** `origin/integration/b6-storage` (`e6404aaea74b6068fb84b89c92f084b5120ddf49`); M-3.1 baseline `75f47cb8b4d04c53cf2d62df214825aa904a7467` (feature commit `8fad3087ceb9c4f6d66269df306e3dabee4d92b7`).
- **M-3.1.1 Hardening Commit:** `7124b0fa1baab0c8ca9bc10e9abc41095d9e7b02`
- **Scope:** POS & Platform backend concurrency, `SERIALIZABLE` retry coordination, outbound Platform HTTP singleflight coalescing & bounded concurrency, explicit Platform + POS connection-pool budgets (`32 + 48 = 80 <= 97` usable connections on `max_connections = 100`), dual-compatible idempotency upgrade/rollback bridge with server-verified payload hashing, complete direct `SaleId` material-field replay validation & B6 HTTP `201`/`200` semantics, concurrency-safe `SAVEPOINT` customer/supplier branch access grants, and predictable `409 pos.sale.concurrency_conflict` (`Retry-After: 1`) overload shedding. Zero frontend changes, zero schema migrations (`Platform 102 / POS 148`), zero new NuGet dependencies, zero planner overrides, zero receipt-number redesign.

---

## 1. Critical Audit of `recommended-m3-fix.patch` vs M-3.1 Implementation

Each proposal in the M-3 prototype patch (`recommended-m3-fix.patch`) was reviewed independently before writing M-3.1:

| Area | Prototype (`recommended-m3-fix.patch`) | M-3.1 Decision & Correction |
| --- | --- | --- |
| **1. Receipt-number allocation (`pos.sale_number_sequences`)** | Opened an autonomous `NpgsqlConnection` outside the `SERIALIZABLE` transaction (`INSERT ... ON CONFLICT DO UPDATE`). | **Rejected autonomous connection.** An out-of-transaction counter permanently burns sequence numbers on every `40001` retry, `409` stock shortage, `400` domain error, or client disconnect (introducing receipt-number gaps without owner approval) and doubles connection-pool demand under load. Instead, M-3.1 keeps `pos.sale_number_sequences` **strictly inside the `SERIALIZABLE` transaction**, validates domain rules + stock availability *before* touching the sequence row, and removes `pg_advisory_xact_lock` when `IsolationLevel == Serializable` (eliminating the doomed stale-snapshot FIFO convoy). Result: **0 gaps across 1,829+ concurrent benchmark sales** and **100% completion through `c = 50`**. |
| **2. Platform metadata warm-up (`IOrganizationBranchDirectory`, `IOrganizationTaxConfigurationCapabilityReader`)** | Used private instance fields on `PosOrganizationBranchDirectory` and `PlatformOrganizationTaxConfigurationCapabilityClient`. | **Fixed Transient DI lifetime bug.** Both clients are registered via `AddHttpClient<TInterface, TImpl>()` (**Transient**), so `CheckoutSale` and `SaleStockService` received separate instances and `SaleStockService` still issued Platform HTTP GETs *inside* the `SERIALIZABLE` transaction. M-3.1 memoizes read-only responses per HTTP request in `HttpContext.Items` (keyed by organization, inheriting caller auth/session headers, and discarded at request end) and warms all 4 lookups in parallel before `BeginTransactionAsync`. |
| **3. Pooled DB connection hold during retry backoff** | Declared `await using var tx` across the entire loop body, holding the `NpgsqlConnection` open while sleeping in `Task.Delay`. | **Fixed connection-pool retention.** M-3.1 disposes `tx` (closing and returning the pooled `NpgsqlConnection`) *before* `await Task.Delay(...)` or post-rollback winner checks. Peak active connections at `c = 50` dropped from `42–50` to `6–14`, and 16 continuous virtual terminals averaged `0.66` active connections (`17` peak total). |
| **4. `SET LOCAL enable_seqscan = off`** | Executed `SET LOCAL enable_seqscan = off;` unconditionally on every checkout transaction. | **Removed after A/B benchmark.** Benchmarked all 53 cells both **without** (`m31_seqscan_on`) and **with** (`m31_seqscan_off`) `SET LOCAL enable_seqscan = off`. Both achieved **100% (`1,829 / 1,829`) valid completion through `c = 50`** with `0` HTTP `500`s; standard planner (`enable_seqscan` untouched) was faster on multi-line carts (`S3 c=50`: `p50 = 980 ms` vs `1,262 ms`) by avoiding an extra SQL round-trip per attempt. Instead, M-3.1 targeted `pk_inventory_branch_balances (organization_id, branch_id, product_id)` via `GetAsync` / `ListByBranchAndProductIdsAsync` so materialized branches never scan sibling branches' balance rows. |
| **5. `xmin` on `pos.inventory_branch_balances`** | Left `InventoryBranchBalanceRecord` without `xmin` mapping. | **Verified safe without migration; documented future migration option.** Adding `.IsRowVersion()` without a migration triggers `HasPendingModelChanges()` in `PosDatabaseGovernanceGuardTests`. All checkout paths run under `IsolationLevel.Serializable` (where PostgreSQL `ExecUpdate` natively aborts on concurrent tuple `xmax` modifications with `40001`), and all non-checkout paths run under `ExecuteWithProductReservationLocksAsync` (`pg_advisory_xact_lock` per `(org, product)`) or co-update `InventoryAccountRecord` / `InventoryTransferRecord` (`xmin`-mapped). |
| **6. Ambiguous commit outcomes & HTTP `409` exhaustion** | Converted commit exceptions to `409` if `winner == null`. | **Hardened commit reconciliation.** Track `commitAttempted = true` immediately before `tx.CommitAsync`. Non-rollback exceptions during `CommitAsync` (`08007`, transport drop, timeout, mid-commit caller cancel) reconcile against `pos.idempotency_records` (or `TryReconcileDirectSaleAsync` for non-idempotent requests); if DB is unreachable or commit status remains unknown, the original exception is rethrown so unknown outcomes are **never** concealed as definitive `409` rejections. Confirmed rollbacks that exhaust retries return `409` (`errorCode = "pos.concurrency_conflict"`, `Retry-After: 1`). |
| **7. Idempotency & server-side payload verification** | Trusted client `X-Pos-Payload-Hash` header alone; did not retry non-idempotent direct checkouts; cold duplicate races on non-sale endpoints could surface entity conflicts. | **Added canonical server-side `v2:` digest + cross-mutation race resolution.** `PosSecurityPipeline` buffers request bodies when idempotency headers are present (bounded by Kestrel 1 MiB limit). `PosIdempotencyEndpointHelper` computes `v2:<sha256(clientHash + method + path + branchHeader + canonicalJsonDigest)>` (invariant to whitespace, property order, and omitted nulls; rejects mutated body/route/branch even with a spoofed static `X-Pos-Payload-Hash`; backward-compatible with pre-M3.1 64-hex rows). Direct checkouts without `Idempotency-Key` use `ExecuteTransientAsync` + `SaleIdPayloadMismatch` verification. Cold duplicate-key races across all ~50 idempotent endpoints check `TryFindWinnerAsync` after rollback before surfacing domain conflicts. |

---

## 2. Benchmark Summary (PostgreSQL 18 Disposable Stack)

Equivalent synthetic PostgreSQL 18 environment (`exits-m31-pg`, `127.0.0.1:25591`, Platform `6688`, POS `6690`, Release builds, identical `exits_pos_fixture_template` snapshot per run):

### 2.1 53-Cell Matrix Aggregate Comparison

| Metric | Baseline (`e6404aaea7`) | M-3.1 (Standard Planner — Shipped) | M-3.1 (`SET LOCAL enable_seqscan = off` A/B) |
| --- | --- | --- | --- |
| **Cells with `0` HTTP `500`** | `6 / 53` (`11.3%`) | **`53 / 53` (`100%`)** | **`53 / 53` (`100%`)** |
| **Total HTTP `500` responses** | `1,722` | **`0`** | **`0`** |
| **Deadlocks (`40P01`)** | `0` | **`0`** | **`0`** |
| **`S1` same SKU (`c = 20` / `c = 50`)** | `3/60` (`5%`) / `3/150` (`2%`) | **`60/60` (`100%`) / `150/150` (`100%`)** | `60/60` (`100%`) / `150/150` (`100%`) |
| **`S2` different SKUs (`c = 20` / `c = 50`)** | `3/60` (`5%`) / `3/150` (`2%`) | **`60/60` (`100%`) / `150/150` (`100%`)** | `60/60` (`100%`) / `150/150` (`100%`) |
| **`S3` reverse-order carts (`c = 20` / `c = 50`)** | `3/60` (`5%`) / `3/150` (`2%`) | **`60/60` (`100%`, `p50=347ms`) / `150/150` (`100%`, `p50=980ms`)** | `60/60` (`100%`, `p50=353ms`) / `150/150` (`100%`, `p50=1262ms`) |
| **`S4` multi-terminal/shift (`c = 20` / `c = 50`)** | `3/60` (`5%`) / `3/150` (`2%`) | **`60/60` (`100%`, `34.4 tx/s`) / `150/150` (`100%`, `32.0 tx/s`)** | `60/60` (`100%`, `28.3 tx/s`) / `150/150` (`100%`, `29.9 tx/s`) |
| **`S5a` multi-branch same SKU (`c = 20` / `c = 50`)** | `3/60` (`5%`) / `3/150` (`2%`) | **`60/60` (`100%`) / `150/150` (`100%`)** | `60/60` (`100%`) / `150/150` (`100%`) |
| **`S5c` cross-tenant (`c = 20` / `c = 50`)** | `3/60` (`5%`) / `3/150` (`2%`) | **`60/60` (`100%`) / `150/150` (`100%`)** | `60/60` (`100%`) / `150/150` (`100%`) |
| **`S6a` cold duplicate key (`c = 50`)** | `3` `201` + `147` `500` | **`3` `201` + `147` `200` (`0` `500`)** | `3` `201` + `147` `200` (`0` `500`) |
| **`S6b` warm replay (`c = 50`)** | `150` `200` (`8.0ms p50`) | **`150` `200` (`8.1ms p50`, `3,847–4,199 tx/s`)** | `150` `200` (`7.6ms p50`, `5,603 tx/s`) |
| **`S7` insufficient stock (`stock=5`, `c=50`)** | `3` `201` (`1/trial`) + `147` `500` | **`15` `201` (`5/trial`) + `135` `409` (`0` `500`, only `26` retries)** | `15` `201` (`5/trial`) + `135` `409` (`0` `500`) |
| **`S8a` TCP aborts / `S8b` `400` rollbacks (`c=20`)** | `3/30` valid `201`, `27` `500` | **`30/30` valid `201`, `0` `500`, `0` stuck locks** | `30/30` valid `201`, `0` `500`, `0` stuck locks |
| **Total committed sales / receipt gaps** | `164` sales / `0` gaps | **`1,829` sales / `0` gaps (`1..1705` Org1, `1..124` Org2)** | `1,829` sales / `0` gaps |
| **Oversells / duplicate records** | `0` / `0` | **`0` / `0`** | `0` / `0` |

### 2.2 Sustained-Load & Overload Connection-Pool Benchmarks

- **16 Continuous Virtual POS Terminals (30.5s, zero think time, mixed hot SKU + reverse-order multi-item + distinct SKU + 10% non-idempotent direct):**
  - `1,234` requests -> **`1,208` `201 Created` (`39.59 committed tx/s`, `97.9%` commit rate) + `26` `409 pos.concurrency_conflict` (`Retry-After: 1`) + `0` HTTP `500` + `0` `40P01`**.
  - Stable across all six 5-second windows (`p50`: `215ms -> 160ms -> 187ms -> 215ms -> 202ms -> 204ms`; `tx/s`: `29.0 -> 44.0 -> 40.0 -> 40.6 -> 42.4 -> 42.4`).
  - **DB Connection Pool (`MaxPoolSize = 100`):** `peakTotal = 17`, `peakActive = 5`, `avgActive = 0.66`.
  - **Integrity:** `1,208` sales, `0` duplicate sales/movements, `0` negative balances, **`0` receipt-number gaps**.
- **80 Continuous Virtual POS Terminals Overload Stress (15s, zero think time):**
  - `522` requests -> **`341` `201 Created` (`20.37 tx/s`) + `181` controlled `409 pos.concurrency_conflict` (`Retry-After: 1`) + `0` HTTP `500`**.
  - **DB Connection Pool:** `peakTotal = 79/100` (never exhausted), `peakActive = 30`, `avgActive = 3.43`, max request latency strictly bounded (`4.21s`), **`0` receipt-number gaps** across all `1,549` cumulative sales.

---

## 3. Stage M-3.1.1 — Independent Acceptance Hardening (2026-12-23)

Independent acceptance review (`M31_INDEPENDENT_ACCEPTANCE.md`) audited commit `75f47cb8b4` under PostgreSQL 18 default `max_connections = 100` (`superuser_reserved_connections = 3`, `97` usable client connections) shared across Platform and POS, identifying four material backend findings (`M31-AUD-01..04`) and one inherited test-helper flake (`M31-AUD-05`). Every material defect was reproduced via automated tests failing against `75f47cb8b4` prior to applying fixes.

### 3.1 Root Causes, Reproductions, and Implemented Corrections

| Finding | Baseline Reproduction (`75f47cb8b4`) | M-3.1.1 Architectural Resolution |
| --- | --- | --- |
| **`M31-AUD-01` (`R-199`) — Platform HTTP/DB fan-out & unbudgeted connection pools** | 20 concurrent cold checkouts triggered **80 concurrent Platform HTTP GETs** (`20 × 4` endpoints), while both Platform and POS defaulted to Npgsql `MaxPoolSize = 100` (`200 > 97` usable slots on `max_connections = 100`), risking `53300: sorry, too many clients already`. Reproduced in `PosConcurrencyUnitTests` (`Expected: 1, Actual: 20` and `Range: 1..48, Actual: 100`). | 1. **Explicit Pool Budgets:** `Platform.Infrastructure` defaults `MaxPoolSize = 32` (`DatabasePool:MaxPoolSize`, `1..90`) and `PinoyBusinessPOS.Infrastructure` defaults `MaxPoolSize = 48` (`DatabasePool:MaxPoolSize`, `1..90`), capping aggregate single-pair Platform + POS connections at **`80 <= 97`** usable slots (leaving 17 slots headroom for ops/monitoring). Explicit connection-string `MaxPoolSize` overrides remain respected.<br>2. **Derived Branch Metadata & 2-Call Cold Warm-Up:** `PosOrganizationBranchDirectory` derives request-scoped `PrimaryBranchByOrg` and `DisplayNamesByOrg` directly from `/branches`, and `SaleUseCases.WarmReadOnlyContextAsync` sequences branch warm-up alongside tax compliance, cutting per-checkout cold Platform calls from `4` to `2`.<br>3. **Bounded Concurrency, Cancellation-Safe Coalescing & Safe Short-TTL Cache (`PosPlatformOutboundCoordinator`):** Bounds concurrent POS -> Platform metadata/device calls (`PosPlatformClient:MaxConcurrentRequests = 16`, separate `15s` queue vs `5s` execution timeouts), coalesces identical concurrent in-flight lookups without cross-cancelling sibling waiters when one caller aborts, and caches **only** `2xx` verified responses for `5s` (`PosPlatformClient:MetadataCacheTtlSeconds = 5`) using caller-credential-scoped keys (`caller:{op}:{orgId}:{sha256(session|bearer|actor)}`) for user-filtered branch access and verified-org keys (`org-verified:{op}:{orgId}`) only after `PosAuthItems.ProductAccessAllowed == true && OrganizationId == orgId`. Never caches `401`/`403`/`5xx`/transport failures; live per-transaction device authorization (`PosDeviceTransactionAuthorization`) uses coalescing + bounded concurrency with `allowShortTtlCache: false` to preserve immediate device revocation; `PlatformTokenIntrospectionClient` reduces default TTL from `45s` to `15s` (`IntrospectionCacheTtlSeconds`) with singleflight coalescing. |
| **`M31-AUD-02` (`R-200`) — Idempotency rollback hazard & legacy hash spoofing** | M-3.1 wrote `v2:<64-hex>` directly into `pos.idempotency_records.payload_hash`. Rolling back to pre-M3.1 (`e6404aaea7`), which checks `existing.PayloadHash == headers.PayloadHash`, caused **legitimate pending retries of already-committed sales to fail with HTTP `409 Conflict`**. In addition, legacy 64-hex rows accepted a replayed static `X-Pos-Payload-Hash` if the attacker mutated the JSON body. Reproduced in `PosCheckoutConcurrencyAndReliabilityTests`. | **Dual-Compatible Storage Bridge + Raw-Body Legacy Verification:** `PosIdempotencyService` stores the authentic server-computed 64-hex raw-body SHA-256 in `pos.idempotency_records.payload_hash` (matching well-behaved pre-M3.1 clients byte-for-byte after a `git revert` rollback) while persisting the canonical server verifier (`\|v2:<48-hex>`, 192-bit collision resistance, total length `61 <= 64` `character varying(64)`) inside `outcome_code` (`succeeded\|v2:<48-hex>`) and unwrapping `OutcomeCode` to `"succeeded"` on read. Verified across all 4 states: M-3.1.1 dual-compatible rows, historical M-3.1 `v2:<64-hex>` rows, pre-M3.1 legacy rows (now rejecting spoofed static `X-Pos-Payload-Hash` + mutated body via `RawBodyPayloadHash`), and rollback to `e6404aaea7` (`200 OK` on legitimate replay, `409` on modified payload). |
| **`M31-AUD-03` (`R-201`) — Incomplete direct `SaleId` replay validation & B6 HTTP status** | Direct `SaleId` replay (`ExistingSaleMatchesRequest`) ignored `CommercialDiscounts`, `PriceOverrides`, `GCashReference`, `SourceQuotationId`, B2B `BuyerConnectionId`/`BuyerOrganizationId`, and `PersonalPublicUserId`, returning `201 Created` on tampered replays; furthermore, a B6 recovery retry carrying a fresh `Idempotency-Key` for an already-committed `SaleId` returned `201` instead of `200` (`replayed`). Reproduced in `PosCheckoutConcurrencyAndReliabilityTests`. | **Full Material-Field `ExistingSaleMatchesRequestAsync` + `isDomainReplay` HTTP `200` Hook:** Validates `PaymentMethod`, `BranchId`, `GCashReference`, `AmountTendered`, `SourceQuotationId` (with or without `lines`), `BuyerParty` + `CustomerId` + `BuyerConnectionId` + `BuyerOrganizationId` + `PersonalPublicUserId`, Utang `CreditEntryId` & `CurrentDueDate`, 1:1 `CommercialDiscounts` (`Scope`, `Method`, `RequestedValue`, normalized `Reason`, target line), 1:1 `PriceOverrides` (`AppliedUnitPrice`, normalized `Reason`, `ExpectedBaselineUnitPrice`, target line), and ordered `Lines` (`ProductId`, `SellingUnitId`, `EnteredQuantity`/`Quantity`, `UnitPriceSnapshot`, `LineTotal`) in both `ExecuteAsync` and `TryReconcileDirectSaleAsync`. Any mismatch returns `409 pos.sale.id_payload_mismatch`. `SaleEndpoints` wires `onDomainSaleReplayed` -> `isDomainReplay` so `Idempotency-Key` requests hitting an existing `SaleId` return `200 OK` (`replayed`), while legacy non-idempotent direct `SaleId` calls preserve `201 Created` on exact match. |
| **`M31-AUD-04` (`R-202`) — Non-atomic customer/supplier branch access grant race** | Concurrent `SERIALIZABLE` checkouts or customer reads granting secondary branch access (`GrantCustomerBranchAsync` / `GrantSupplierBranchAsync`) executed `AnyAsync` + `INSERT`, racing into `23505` `pk_customer_branch_access` and poisoning the surrounding `SERIALIZABLE` transaction (`BadRequest` / `500`). Reproduced in `PosCheckoutConcurrencyAndReliabilityTests`. | **Pure EF Core `SAVEPOINT` Idempotent Grant (`PartyBranchAccessRepositories.PersistGrantIdempotentlyAsync`):** Creates a PostgreSQL `SAVEPOINT` (`IDbContextTransaction.CreateSavepointAsync`) when participating in an ambient transaction, attempts `SaveChangesAsync`, and on `PostgresException(SqlState == "23505")` specifically for `"pk_customer_branch_access"` or `"pk_supplier_branch_access"`, rolls back strictly to the savepoint, detaches the duplicate entity, and returns cleanly while keeping the outer `SERIALIZABLE` transaction healthy. Non-PK constraints (`23503` FK, `40001` serialization, etc.) are never swallowed, and zero raw SQL DDL/DML strings are introduced (`ExItS.ArchitectureTests` 232/232 green). |
| **`M31-AUD-05` (`R-203`) — Inherited test-helper register code flake** | `PosShiftIntegrationSupport.EnsureRegisterAsync` uses `Count % 90` when generating register codes in parallel test helpers (`ix_registers_org_code` collision observed once on baseline). | Tracked separately as inherited test-helper issue **`R-203`** without weakening or altering unrelated test suites. |

---

### 3.2 PostgreSQL 18 (`max_connections = 100`) Aggregate Benchmark & Ledger Audit

Executed against disposable PostgreSQL 18.4 (`exits-m311-stack-pg`, verified `SHOW max_connections = 100`, `superuser_reserved_connections = 3`, **`97` usable client slots**), Release builds of Platform API (`6688`, `MaxPoolSize = 32`) and POS API (`6690`, `MaxPoolSize = 48`), sampling `pg_stat_activity` every `40 ms` across **both** `exits_platform_isolated` and `exits_pos_isolated` simultaneously (`database-concurrency/M311/logs/m311-acceptance-results.json`):

| Scenario | `c = 20` Result & Aggregate `pg_stat_activity` | `c = 50` Result & Aggregate `pg_stat_activity` |
| --- | --- | --- |
| **`S0` Cold Platform metadata fan-out** | `20/20` `201` (`0` `500`, `0` `53300`), `p50=377ms`, **`aggConn=54/97` (`plat=6, pos=48`)** | `50/50` `201` (`0` `500`, `0` `53300`), `p50=823ms`, **`aggConn=54/97` (`plat=6, pos=48`)** |
| **`S1` Hot single SKU** | `60/60` `201` (`27.1 tx/s`, `p50=343ms`), **`aggConn=54/97` (`6+48`)** | `150/150` `201` (`29.0 tx/s`, `p50=788ms`), **`aggConn=54/97` (`6+48`)** |
| **`S2` Distinct SKUs** | `60/60` `201` (`27.0 tx/s`, `p50=360ms`), **`aggConn=54/97` (`6+48`)** | `150/150` `201` (`33.7 tx/s`, `p50=766ms`), **`aggConn=54/97` (`6+48`)** |
| **`S3` Reverse-order overlapping carts** | `60/60` `201` (`22.3 tx/s`, `p50=419ms`), **`aggConn=54/97` (`6+48`)** | `150/150` `201` (`26.0 tx/s`, `p50=983ms`), **`aggConn=54/97` (`6+48`)** |
| **`S4` Multi-terminal / multi-shift** | `60/60` `201` (`26.4 tx/s`, `p50=358ms`), **`aggConn=54/97` (`6+48`)** | `150/150` `201` (`30.9 tx/s`, `p50=778ms`), **`aggConn=54/97` (`6+48`)** |
| **`S5a` Multi-branch same SKU** | `60/60` `201` (`28.1 tx/s`, `p50=363ms`), **`aggConn=54/97` (`6+48`)** | `150/150` `201` (`32.0 tx/s`, `p50=813ms`), **`aggConn=54/97` (`6+48`)** |
| **`S5c` Cross-tenant organizations** | `60/60` `201` (`24.4 tx/s`, `p50=380ms`), **`aggConn=54/97` (`6+48`)** | `150/150` `201` (`31.3 tx/s`, `p50=779ms`), **`aggConn=54/97` (`6+48`)** |
| **`S6a` Cold identical `Idempotency-Key` race** | `3` `201` + `57` `200` (`118.4 tx/s`, `p50=170ms`), **`aggConn=54/97`** | `3` `201` + `147` `200` (`285.8 tx/s`, `p50=190ms`), **`aggConn=54/97`** |
| **`S6b` Warm `Idempotency-Key` replay** | `60` `200` (`4,040 tx/s`, `p50=4.4ms`), **`aggConn=54/97`** | `150` `200` (`6,186 tx/s`, `p50=6.6ms`), **`aggConn=55/97` (`6+49`)** |
| **`S7` Insufficient stock (`stock = 5` / trial)** | `15` `201` + `45` `409` (`oversold=false`, `conserved=true`), **`aggConn=54/97`** | `15` `201` + `135` `409` (`oversold=false`, `conserved=true`), **`aggConn=54/97`** |
| **`S8a` Mixed mid-flight client TCP aborts** | `30/30` non-aborted `201` (`0` `500`, `0` stuck locks), **`aggConn=54/97`** | `75/75` non-aborted `201` (`0` `500`, `0` stuck locks), **`aggConn=54/97`** |
| **`S9` Concurrent customer branch grant + Utang + GCash** | `20/20` `201`, `grantRows=1`, `utangSales=7/7`, **`aggConn=54/97`** | `50/50` `201`, `grantRows=1`, `utangSales=17/17`, **`aggConn=54/97`** |

- **`S11` Sustained Load (16 continuous VTs, 20s, zero think time, mixed Cash / ManualGCash / Utang / multi-branch / multi-org / 10% direct non-idempotent):**
  - `898` requests -> **`877` `201 Created` (`42.7 committed tx/s`, `p50=174.3ms`) + `21` `409 pos.sale.concurrency_conflict` (`Retry-After: 1` on `21/21`) + `0` HTTP `500` + `0` `53300`**, **`aggConn = 54/97` (`plat=6, pos=48`)**.
- **`S12` Overload Shedding (80 continuous VTs, 12s, zero think time):**
  - `605` requests -> **`397` `201 Created` (`29.3 committed tx/s`) + `208` bounded `409 pos.sale.concurrency_conflict` (`Retry-After: 1` on `208/208`) + `0` HTTP `500` + `0` `53300`**, **`aggConn = 51/97` (`plat=3, pos=48`)**.
- **Cumulative Database Ledger Conservation (`8,600` committed sales across both benchmark passes):**
  - `totalSales = 8,600` (`cash = 8,504` + `manual_gcash = 48` + `utang = 48`; `paymentBreakdownConservationDelta = 0`)
  - `utangSalesCount = 48`, `creditEntriesCount = 48`, `utangSalesTotalAmount = 1,440.00`, `creditEntriesTotalAmount = 1,440.00`
  - `duplicateSaleNumbers = 0`, `duplicateSaleDeductions = 0`, `duplicateCreditEntries = 0`, `orphanSalesWithoutMovement = 0`, `orphanMovementsWithoutSale = 0`, `negativeInventoryAccounts = 0`, `negativeBranchBalances = 0`
  - **`totalSequenceGapCount = 0`** (`Org 1`: `1..7171` contiguous, `last_value = 7171`; `Org 2`: `1..1429` contiguous, `last_value = 1429`).

---

## 4. Verified Upgrade, Rollback Procedure & Deployment Gate

Nothing has been merged into `integration/b6-storage` or `main`, and **zero database migrations** were added (`Platform 102 / POS 148` unchanged; `HasPendingModelChanges() == false`).

1. **Before merge:** Discard or hold `fix/m3-pos-checkout-concurrency`; `integration/b6-storage` (`e6404aaea7`) and `main` remain untouched.
2. **Post-merge rollback compatibility & explicit SQL gate:**
   - **M-3.1.1 rows are natively rollback-safe:** Every idempotency record written by M-3.1.1 stores the authentic 64-hex raw-body SHA-256 in `pos.idempotency_records.payload_hash` and encodes `|v2:<48-hex>` inside `outcome_code`. Pre-M3.1 code (`e6404aaea7`) compares `existing.PayloadHash == headers.PayloadHash` and returns `ResponseStatusCode` + `ResponseBodyJson` without rejecting `outcome_code`, so pending client retries replay with `200 OK` and tampered retries still fail with `409 Conflict` after a `git revert`.
   - **Mandatory Pre-Rollback SQL Gate (guards against any historical M-3.1 `8fad3087ce` rows):** Before deploying a rollback to pre-M3.1 (`e6404aaea7`) on any environment where intermediate commit `8fad3087ce` ever ran, execute:
     - `SELECT count(*) AS non_rollback_compatible_v2_rows FROM pos.idempotency_records WHERE payload_hash LIKE 'v2:%';`
     - **Gate rule:** Result **must equal `0`** (verified `0` across all `7,328` benchmark idempotency rows on M-3.1.1). If non-zero on a staging DB that previously ran `8fad3087ce`, wait for the idempotency retention window or drain pending client retries before rolling back past M-3.1.1.
   - Rebuild `ExItS.slnx -c Release`, run `ExItS.ArchitectureTests` and POS test suites, and deploy the `git revert` commit normally (never force-push or rewrite history).

---

## 5. Owner Decisions & Operational Notes (Non-Blocking for Single-Pair Deployment)

1. **Multi-Replica Connection-Pool Budgeting (`R-204`):**
   - Default Npgsql pool budgets (`Platform = 32`, `POS = 48`, sum = `80 <= 97` usable connections) guarantee zero connection exhaustion for a single Platform + POS API pair sharing one PostgreSQL `max_connections = 100` instance.
   - If horizontal scale-out (`N > 1` POS or Platform replicas) targets a single `max_connections = 100` PostgreSQL instance without PgBouncer, operators **must** either set `DatabasePool:MaxPoolSize` proportionally (`e.g., Platform = 16, POS = 24` for 2 replicas) or place transaction-pooled PgBouncer / separate PostgreSQL instances (`B7`) in front of each database.
2. **Daily Receipt-Number Throughput Ceiling vs Gap-Free Continuity (`pos.sale_number_sequences`):**
   - M-3.1.1 preserves **100% gap-free** `SAL-YYMMDD-NNN` numbering per `(organization_id, business_date)` inside `SERIALIZABLE` (`0` gaps across `8,600` committed sales; `~30–43 committed tx/s` per single organization).
   - **Owner Decision (only if a single tenant ever requires >50 sustained checkouts/sec):** Authorize either per-register/per-branch receipt prefixes (`SAL-BR01-YYMMDD-NNN`, zero gaps per register) or gap-tolerant sequence allocation for non-BIR internal operational sale numbers.
3. **Optional Future Schema Hardening Migration (Separate Migration Approval):**
   - Map PostgreSQL `xmin` concurrency token onto `InventoryBranchBalanceRecord` and add secondary index `ix_inventory_branch_balances_org_product (organization_id, product_id)` when a schema migration window is authorized.
