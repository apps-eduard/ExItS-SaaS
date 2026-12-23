# Application ownership and dependency boundaries

[Project state](../../PROJECT_STATE.md) | [Enterprise architecture](enterprise-architecture-and-portfolio.md) | [Client experience boundaries](client-experience-boundaries.md)

**Status:** Stage A1 verified current ownership, Stage A2 recommended ownership, Stage B0 authorized later-split direction. Current runtime is unchanged. Dedicated Consumer database, independent Consumer API, cookie isolation, and deployment separation remain pending.

## Current applications

| Application | Source | Depends on | Must not own |
|---|---|---|---|
| Combined Personal / Organization / POS React PWA | `src/Products/PinoyBusinessPOS/ExItS.PinoyBusinessPOS.React` | Platform API `/platform-api`, POS API `/pos-api` | Platform Admin, other product databases |
| Pinoy One Web (B4, on `main`) | `src/Consumer/PinoyOne/ExItS.PinoyOne.Web` | Platform API `/platform-api`, POS API buyer endpoints `/pos-api`, Pinoy Business origin for handoff only | Seller Business operations, Organization staff sessions, Business UI, offline POS data, any database |
| Pinoy Business POS Web (B5, on `main`) | `src/Products/PinoyBusinessPOS/ExItS.PinoyBusinessPOS.Web` | Platform API `/platform-api`, POS API `/pos-api`, Pinoy One origin for handoff only | Consumer UI, CSS or modules; combined-client source; Platform Admin |
| Platform Admin React | `src/Platform/ExItS.Platform.Admin.Web` | Platform API | POS operational UI |
| Platform API | `src/Platform/ExItS.Platform.Api` | `ExItS_Platform` | Product operational tables |
| POS API | `src/Products/PinoyBusinessPOS/ExItS.PinoyBusinessPOS.Api` | `ExItS_PinoyBusinessPOS` plus Platform contracts | Platform identity store as product data |

Vite proxies keep browser calls on relative `/platform-api` and `/pos-api`. Fast-local 2030/5178 target host APIs 5288/5290. Local Validation 5177 targets 8091/8092 unless overridden.

## Source structure standard

The active top level of `src/` is exactly four folders. `ExItS.ArchitectureTests` (`SourceTreeStructureArchitectureTests`) fails on any other tracked top-level folder.

| Folder | Owns | Current content |
|---|---|---|
| `src/Platform/` | Identity, organizations, plans, subscriptions, entitlements, Platform Admin | Platform Domain, Application, Infrastructure, API; `ExItS.Platform.Admin.Web` |
| `src/Consumer/` | The independent Pinoy One ecosystem | `PinoyOne/ExItS.PinoyOne.Web` |
| `src/Products/` | Independent Business products, each with its own API and database | `PinoyBusinessPOS` (API, Domain/Application/Infrastructure, `ApiClient` HTTP contract boundary, combined React rollback client, Business Web; legacy MAUI `LocalStore` removed in M-3.1.2), `PinoyBuyNowPayLater`, `PinoyLoanManager`, `PinoyPawnManager`, `PinoyServicePro` |
| `src/Shared/` | Approved technical contracts and genuinely reusable infrastructure only | `ExItS.BackupRestore`, `ExItS.Deployment` |

`Shared` must not hold product features, UI applications or product data. Consumer and Products do not import each other; they meet through Platform and product API contracts.

The obsolete ExItS Premium playground (`src/ExItS.Premium/ExItS.Premium.Web`, package `exits-premium-web`, dev port 5180) was a standalone Personal design playground with no API calls and no dependants. It was retired on `integration/b4-b5` (2026-12-21, on `main` since 2026-12-22) and remains recoverable from Git history at `1fd074ebd`. The same guard blocks its recreation. This does not affect Premium Balanced (the active Personal card style), Pinoy One's Design Studio, Business UI Standards or subscription tiers.

## Current shared versus independent folders

Shared across 2030 and 5178 today:

- Combined React package structure, React Router, Vite PWA, `idb` offline layer
- Platform and POS API clients
- Identity/session handling against Platform auth endpoints
- Organization, staff, sell, catalog, inventory, and Personal feature folders inside the same SPA

Independent or divergent:

- Git worktrees and branches
- 2030 extra UI libraries and Personal modernization
- 5178 Stage 1.2 style folders and Stage 2A.1 playground
- Runtime ports, cookies, localStorage, and service workers (separate origins)

## Authentication and session

Verified from source on both trees:

- Browser session snapshot is kept without persisting `sessionToken` in browser storage (`browser-session.ts`).
- Auth endpoints include `/api/v1/platform/auth/login`, `/me`, `/logout`, account-profile selection, and organization context.
- Personal routes use `RequirePersonalSession`. Organization routes use organization session gates.
- Scope-bound sessions remain [ADR-017](../decisions/ADR-017-scope-bound-sessions.md).

Stage A1 did not re-prove live login in the browser.

## PWA, storage, offline

Both clients:

- `vite-plugin-pwa`, `registerType: "prompt"`, service worker disabled in Vite dev
- IndexedDB via `idb`, database name `exits-offline-${scope}-${scopeKey}`
- Personal and Organization offline scopes
- localStorage for UI preferences and similar non-session data

Offline POS operations remain product-owned. A future Consumer split must not move POS outbox data into Consumer.

## Proposed future applications

| Proposed app | May depend on | Must not depend on |
|---|---|---|
| Consumer (2030) | Platform identity and Personal contracts; published product customer contracts | POS Infrastructure, other product DBs, staff session as Consumer login |
| Pinoy Business POS (2031) | POS API and Platform commercial/session contracts | Consumer UI package as its runtime host |
| Future products (2032–2035) | Their own API/DB plus Platform entitlements | Direct reads of POS or sibling product tables |
| Platform Admin (5195) | Platform API | Product operational UI |

No Stage A1–B3 source split was performed. B4 and B5 created the Consumer and Business packages; both are on `main` since 2026-12-22. They share the Platform and POS APIs and databases; dedicated Consumer database separation (B7) is a mandatory pre-production requirement and is not implemented, and the legacy combined client stays as the rollback path. B6 browser-storage isolation is formally closed on `main` after B6.4 independent acceptance **PASS**. See the browser storage ownership section below. Pinoy One guards (`npm run guard:boundaries`, `npm run guard:bundle`) and Business guards (`src/architecture/pos-web-boundaries.guard.test.ts`, `npm run verify:bundle`) enforce their boundaries. Neither app imports from the other (shared code was copied into each package); they meet only through Platform and POS API contracts and the single-use web-handoff ticket (Business→Pinoy One `targetApp=personal`, Pinoy One→Business `targetApp=organization`, redeemed at each app's `/session/establish`). Published contracts: [stage-b2-api-contract-inventory.md](stage-b2-api-contract-inventory.md).

POS business credit, seller orders, and POS offline outbox remain POS-owned. Personal Finance remains Consumer-owned.

### Browser storage ownership (B6, `integration/b6-storage`)

| Owner | Service worker | Caches | IndexedDB | Web Storage |
|---|---|---|---|---|
| Pinoy Business POS Web (2031) | `/sw.js`, scope `/`, manifest id `/` | `exits-pos-precache-v2-<origin>/`, `exits-pos-runtime-<origin>/`, `pos-static-fonts` | `exits-offline-Organization-*`, `exits-pos-checkout-recovery` | `exits.pos-client.*`, `exits.pos.*`, listed legacy keys |
| Pinoy One Web (2130) | `/sw.js`, scope `/`, manifest id `/?app=pinoy-one` | `pinoy-one-*` | none app-owned (Workbox expiration only) | `pinoy-one.*` |

Each app deletes or unregisters only what it owns, verified by exact name, scope and script. Neither runs Workbox's same-origin `cleanupOutdatedCaches` sweep. Details: [B6 POS design](stage-b6-pos-storage-isolation.md), [B6 Pinoy One storage and PWA](../../src/Consumer/PinoyOne/ExItS.PinoyOne.Web/docs/b6-consumer-storage-and-pwa.md).

## Cross-application rules

- Preserve Platform / product database ownership.
- Do not introduce cross-product foreign keys.
- Do not point 2030 at 5178 Personal as a replacement.
- IndexedDB, localStorage, and service workers are origin-scoped and do not automatically transfer across ports.
- Session cookies are host-scoped. Ports alone do not isolate `.ExItS.Platform.Auth`. `Path=/` and no `Domain` attribute were verified from source.
- Personal operational tables currently persist in the Platform database with foreign keys to `platform_users`. Stage A2 recommends moving those tables to a Consumer database with opaque identity IDs.
- 2030 source changes do not appear on 5177 until an authorized merge or publish.
