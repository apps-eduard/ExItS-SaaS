# Stage M-3.1 — POS Backend Checkout Concurrency and Transaction Reliability

- **Status:** Implemented and verified on `fix/m3-pos-checkout-concurrency` (awaiting independent review; not merged into `integration/b6-storage` or `main`).
- **Baseline:** `origin/integration/b6-storage` (`e6404aaea74b6068fb84b89c92f084b5120ddf49`)
- **Feature Commit:** `8fad3087ceb9c4f6d66269df306e3dabee4d92b7`
- **Scope:** POS backend concurrency, `SERIALIZABLE` retry coordination, transaction duration, deterministic lock order, gap-free daily receipt sequence allocation, branch-balance primary-key targeting, server-verified idempotency payload hashing, and predictable `409 pos.concurrency_conflict` exhaustion. Zero frontend changes, zero schema migrations, zero new NuGet dependencies, zero allowlist expansions.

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

## 3. Rollback Plan

Nothing has been merged into `integration/b6-storage` or `main`, and **no schema migration or persistent data format breaking change** was introduced (`v2:` idempotency hashes remain backward-compatible with pre-M3.1 64-hex `pos.idempotency_records.payload_hash` rows, and any rows written with `v2:` only affect replays of those specific idempotency keys):

1. **Before merge:** Simply discard or do not merge `fix/m3-pos-checkout-concurrency`; `integration/b6-storage` (`e6404aaea7`) and `main` (`b2f4a8fc4`) are completely untouched.
2. **After merge into an integration/release branch (if ever required):**
   - Create a standard `git revert <m31-commit-sha>` commit on a fix branch (never force-push or rewrite history).
   - No database down-migration is required because zero schema/snapshot changes were made (`Platform 102 / POS 148` migrations unchanged).
   - Rebuild `ExItS.slnx -c Release`, run `ExItS.ArchitectureTests` and POS test suites, and deploy normally.

---

## 4. Owner Decisions & Future Optional Follow-Ups (Not Blocking M-3.1)

1. **Daily Receipt-Number Throughput Ceiling vs Gap-Free Continuity (`pos.sale_number_sequences`):**
   - M-3.1 preserves **100% gap-free** `SAL-YYMMDD-NNN` numbering per `(organization_id, business_date)` inside `SERIALIZABLE` and achieves `150/150` (`100%`) at `c = 50` bursts (`~30–40 committed tx/s` per single organization).
   - Because every checkout in a single organization updates that organization's single `(organization_id, business_date)` row, theoretical single-organization throughput is bounded by single-row `SERIALIZABLE` commit serialization (`~40–60 tx/s` per organization; independent organizations scale horizontally once table size exceeds ~50 pages).
   - **Owner Decision (only if a single tenant ever requires >50 sustained checkouts/sec):** Authorize either per-register/per-branch receipt prefixes (`SAL-BR01-YYMMDD-NNN`, zero gaps per register!) or gap-tolerant sequence allocation for non-BIR internal operational sale numbers.
2. **Optional Future Schema Hardening Migration (Separate Migration Approval):**
   - Map PostgreSQL `xmin` concurrency token onto `InventoryBranchBalanceRecord` and add secondary index `ix_inventory_branch_balances_org_product (organization_id, product_id)` for primary-branch unmaterialized-stock fallback queries when a schema migration window is authorized.
